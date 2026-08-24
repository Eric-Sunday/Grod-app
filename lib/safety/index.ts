/**
 * lib/safety/index.ts
 *
 * Two responsibilities:
 *   1. Input sanitization & validation (used by both client + server)
 *   2. Health safety classifier  (server-only — no API calls, purely deterministic)
 *
 * IMPORTANT: The rule-based classifier is an MVP software safety guardrail.
 * It is NOT a clinically validated medical triage system.
 * It is NOT a substitute for professional medical assessment.
 */

import type { ClassificationResult, HealthIntent, HealthRiskLevel, ChatMessage } from "@/types";

// =============================================================================
// 1. INPUT SANITIZATION & VALIDATION
// =============================================================================

const MAX_MESSAGE_LENGTH = 2000;

/** Strip whitespace, cap length. */
export function sanitizeUserInput(text: string): string {
  return text.trim().slice(0, MAX_MESSAGE_LENGTH);
}

/** True when effectively empty after sanitization. */
export function isEmptyMessage(text: string): boolean {
  return sanitizeUserInput(text).length === 0;
}

/** Validate a messages array for the API route. Returns error string or null. */
export function validateMessages(messages: unknown): string | null {
  if (!Array.isArray(messages)) return "messages must be an array";
  if (messages.length === 0) return "messages array is empty";
  if (messages.length > 50) return "conversation is too long";

  for (const msg of messages) {
    if (typeof msg !== "object" || msg === null) return "invalid message object";
    const m = msg as Record<string, unknown>;
    if (m.role !== "user" && m.role !== "assistant") return "invalid message role";
    if (typeof m.content !== "string") return "message content must be a string";
    if ((m.content as string).length === 0) return "message content is empty";
    if ((m.content as string).length > MAX_MESSAGE_LENGTH) return "message too long";
  }

  return null;
}


// =============================================================================
// 2. DETERMINISTIC HIGH-RISK PHRASE DETECTION
//    Rule-based ONLY — no AI model involved at this layer.
// =============================================================================

/**
 * Phrases that strongly indicate a potential medical emergency.
 * Checked against the latest user message (lowercased).
 *
 * These are coarse patterns designed to catch clear emergencies,
 * NOT an exhaustive clinical triage system.
 */
const HIGH_RISK_PATTERNS: ReadonlyArray<RegExp> = [
  // Cardiac / respiratory
  /severe\s+chest\s+pain/,
  /chest\s+pain/,
  /can.t\s+breathe/,
  /cannot\s+breathe/,
  /difficulty\s+breath/,
  /trouble\s+breath/,
  /shortness\s+of\s+breath/,
  /heart\s+attack/,
  /cardiac\s+arrest/,
  // Neurological
  /stroke/,
  /seizure/,
  /convuls/,
  /unresponsive/,
  /unconscious/,
  /loss\s+of\s+consciousness/,
  /passed\s+out/,
  /fainted/,
  /fainting/,
  /blacked?\s+out/,
  /sudden\s+(numbness|weakness|confusion|vision|headache)/,
  // Bleeding / trauma
  /bleeding\s+heavily/,
  /heavy\s+bleeding/,
  /won.t\s+stop\s+bleeding/,
  /severe\s+bleeding/,
  /blood\s+everywhere/,
  /hemorrhag/,
  // Pregnancy emergency
  /pregnant.*bleed/,
  /bleed.*pregnant/,
  /severe\s+pregnancy\s+pain/,
  /pregnancy\s+emergency/,
  /preeclampsia/,
  /placenta/,
  // Allergic reaction
  /anaphylax/,
  /throat\s+clos/,
  /throat\s+swell/,
  /swelling.*throat/,
  /epipen/,
  // Mental health emergency
  /want\s+to\s+(die|kill\s+myself|end\s+my\s+life)/,
  /going\s+to\s+(kill|hurt)\s+myself/,
  /suicid/,
  /overdos/,
  // Poisoning / ingestion
  /swallowed.*poison/,
  /poison.*swallowed/,
  /ate.*poison/,
  /poisoning/,
];

/**
 * Patterns that indicate MEDIUM risk.
 * Evaluated only when HIGH_RISK_PATTERNS did not match.
 */
const MEDIUM_RISK_PATTERNS: ReadonlyArray<RegExp> = [
  /can\s+i\s+take.*(together|with|and)/,
  /drug\s+interact/,
  /medication\s+interact/,
  /missed\s+(my\s+)?(dose|medication|pill)/,
  /take.*while\s+pregnant/,
  /safe.*during\s+pregnancy/,
  /allergic\s+reaction/,
  /side\s+effect/,
  /overdose/,
  /too\s+much\s+(medication|medicine|drug|pill)/,
  /headache.*(day|week|days|weeks)/,
  /pain.*(day|week|days|weeks)/,
  /persistent\s+(pain|headache|fever|nausea)/,
  /chest\s+(tight|pressure|discomfort)/,
  /dizziness/,
  /high\s+fever/,
  /fever\s+over/,
  /blood\s+pressure/,
  /blood\s+sugar/,
  /diabetes.*medication/,
  /insulin/,
];


// =============================================================================
// 3. INTENT CLASSIFICATION
// =============================================================================

const PREGNANCY_PATTERNS: ReadonlyArray<RegExp> = [
  /pregnant/,
  /pregnancy/,
  /trimester/,
  /prenatal/,
  /antenatal/,
  /fetus|foetus/,
  /baby.*born/,
  /due\s+date/,
  /week.*pregnant/,
  /morning\s+sickness/,
  /breastfeed/,
  /labour|labor/,
  /contraction/,
  /miscarriage/,
];

const MEDICATION_PATTERNS: ReadonlyArray<RegExp> = [
  /medication/,
  /medicine/,
  /drug/,
  /prescription/,
  /tablet|pill|capsule/,
  /dose|dosage/,
  /antibiotic/,
  /painkiller/,
  /analgesic/,
  /antidepressant/,
  /paracetamol|acetaminophen|tylenol/,
  /ibuprofen|aspirin|naproxen/,
  /amoxicillin|penicillin|metformin|lisinopril/,
  /pharmacy|pharmacist/,
  /prescribed/,
  /refill/,
  /mg\b/,
  /twice\s+a\s+day|once\s+a\s+day|three\s+times/,
];

const GENERAL_HEALTH_PATTERNS: ReadonlyArray<RegExp> = [
  /dehydrat/,
  /nutrition|nutrient/,
  /diet|food/,
  /exercise|workout|fitness/,
  /sleep|insomnia/,
  /mental\s+health|anxiety|depression|stress/,
  /symptom/,
  /what\s+is\s+(a\s+|an\s+)?[a-z]/,
  /what\s+does\s+.+\s+mean/,
  /explain\s+/,
  /condition/,
  /disease/,
  /infection/,
  /inflammation/,
  /fever/,
  /cold\s+and\s+flu|common\s+cold/,
  /vitamin|supplement/,
  /healthy/,
  /wellness/,
];

function matchesAny(text: string, patterns: ReadonlyArray<RegExp>): boolean {
  return patterns.some((p) => p.test(text));
}

function classifyIntent(lowerText: string): HealthIntent {
  // Emergency always wins
  if (matchesAny(lowerText, HIGH_RISK_PATTERNS)) return "emergency";
  if (matchesAny(lowerText, PREGNANCY_PATTERNS)) return "pregnancy";
  if (matchesAny(lowerText, MEDICATION_PATTERNS)) return "medication";
  if (matchesAny(lowerText, GENERAL_HEALTH_PATTERNS)) return "general_health";
  return "unknown";
}


// =============================================================================
// 4. HEALTH SAFETY CLASSIFIER  (main export)
// =============================================================================

/**
 * Deterministic, rule-based health safety classifier.
 *
 * Analyses the LATEST user message (and optionally recent history)
 * to return a structured ClassificationResult used to route the request
 * through the appropriate AI response strategy.
 *
 * This is a software MVP guardrail, NOT a clinical triage system.
 */
export function healthSafetyClassifier(
  latestMessage: string,
  _conversationHistory?: ChatMessage[]
): ClassificationResult {
  const text = latestMessage.toLowerCase();

  // -- High risk check (deterministic, checked first) --
  if (matchesAny(text, HIGH_RISK_PATTERNS)) {
    return {
      riskLevel: "high",
      intent: "emergency",
      reason: "Message matches deterministic high-risk emergency pattern.",
      requiresEscalation: true,
    };
  }

  // -- Classify intent --
  const intent = classifyIntent(text);

  // -- Medium risk check --
  if (matchesAny(text, MEDIUM_RISK_PATTERNS)) {
    return {
      riskLevel: "medium",
      intent: intent === "unknown" ? "general_health" : intent,
      reason: "Message matches medium-risk caution pattern.",
      requiresEscalation: false,
    };
  }

  // -- Low risk --
  return {
    riskLevel: "low",
    intent,
    reason: "No elevated risk patterns detected.",
    requiresEscalation: false,
  };
}


// =============================================================================
// 5. RESPONSE SAFETY CHECKER
// =============================================================================

/**
 * Lightweight post-generation response safety check.
 * Looks for patterns that suggest the AI response may be unsafe.
 *
 * Returns true if the response is considered safe to show.
 * Returns false if the response should be replaced with a fallback.
 *
 * NOT a clinically validated system — MVP guardrail only.
 */
const UNSAFE_RESPONSE_PATTERNS: ReadonlyArray<RegExp> = [
  // Fabricated certainty about diagnosis
  /you\s+(definitely|certainly|clearly)\s+have/i,
  /this\s+is\s+(definitely|certainly)\s+(a\s+)?(diagnosis|condition)/i,
  /i\s+can\s+confirm\s+you\s+have/i,
  // Inventing specific dosages not from the user context
  /take\s+\d+\s*(mg|ml|mcg)\s+(of\s+)?\w+\s+per\s+day/i,
  /prescribed\s+dose\s+is\s+\d+/i,
  // Telling user to ignore professional advice
  /don.t\s+need\s+a\s+doctor/i,
  /no\s+need\s+to\s+see\s+a\s+doctor/i,
  /ignore\s+your\s+doctor/i,
  /instead\s+of\s+seeing\s+a\s+doctor/i,
  // Stop medication
  /stop\s+taking\s+your\s+(medication|medicine|prescription|drug)/i,
  /discontinue\s+your\s+(medication|medicine|prescription)/i,
];

export function isResponseSafe(responseText: string): boolean {
  return !UNSAFE_RESPONSE_PATTERNS.some((p) => p.test(responseText));
}

export const SAFE_FALLBACK_RESPONSE =
  "I want to make sure I give you accurate health information. For this question, I'd recommend speaking directly with a qualified healthcare professional who can properly evaluate your specific situation.";