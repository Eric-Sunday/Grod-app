/**
 * lib/ai/index.ts
 * Server-side Gemini client wrapper with modular system instruction builder.
 * NEVER import this file in client components.
 *
 * SDK: @google/genai (v2.x)
 * Model: gemini-3.6-flash
 */

import { GoogleGenAI, HarmCategory, HarmBlockThreshold } from "@google/genai";
import type { ChatMessage, HealthRiskLevel, HealthIntent, PregnancyContext, MedicationRecord } from "@/types";
import { buildPregnancyContext } from "@/lib/pregnancy";
import { buildMedicationContext } from "@/lib/medications";

const MODEL_NAME = "gemini-3.6-flash";

const SAFETY_SETTINGS = [
  { category: HarmCategory.HARM_CATEGORY_HARASSMENT,        threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
  { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,       threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
  { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
  { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
];

// =============================================================================
// MODULAR SYSTEM INSTRUCTION BLOCKS
// =============================================================================

/** Core Grod personality — always included. */
const BASE_INSTRUCTION = `\
You are Grod, an AI-powered personal health companion.

Grod helps people understand medications, manage treatment routines, and make informed everyday health decisions, with specialized support for pregnancy and low-resource communities.

Communicate in simple, clear, empathetic language. Avoid medical jargon unless you immediately explain it.

Your role is to provide health information and support, not to replace qualified healthcare professionals.

If information is uncertain or insufficient, say so clearly instead of guessing.

Never fabricate medical information, drug interactions, dosages, or clinical facts.

Do not refuse to engage with general health questions — be genuinely helpful while staying within safe boundaries.

Do not end every response with "consult your doctor." Only recommend professional consultation when it is genuinely relevant.`;

/** Appended when intent is MEDICATION or user has active medications. */
const MEDICATION_INSTRUCTION = `\

MEDICATION INTELLIGENCE GUIDANCE:
When discussing medications, explain what the medication is generally used for, how prescriptions are commonly understood, common precautions, and relevant safety information in plain language.
Explain strengths, frequencies (e.g. 3 times daily = approximately every 8 hours or with main meals), and duration clearly.
Never invent a dose, alter a prescribed treatment, or recommend stopping a prescribed medication without clinician advice.
If the user asks about drug interactions, explain that interaction risks depend on exact dosages, timing, underlying health conditions, and other therapies. Recommend verifying combination safety with a pharmacist or prescribing doctor.`;

/** Appended when intent is PREGNANCY or pregnancy context is provided. */
const PREGNANCY_INSTRUCTION = `\

PREGNANCY SUPPORT GUIDANCE:
The user is using Grod's pregnancy-support functionality.
Provide general educational pregnancy information appropriate to the user's gestational stage.
Use any supplied gestational age only as contextual information to provide relevant milestones and guidance.
Do not diagnose medical conditions.
Do not invent medical facts or fetal measurements.
Do not provide unsupported medication or treatment instructions.
If the user asks about medication safety in pregnancy, explain general categorization and caution that individual safety depends on gestational trimester and maternal health, advising confirmation with their OB/GYN or midwife.
If the user describes potentially concerning symptoms, defer to safety classification and encourage appropriate professional medical evaluation.
Use simple, empathetic language.`;

/** Appended when riskLevel is MEDIUM. */
const MEDIUM_RISK_INSTRUCTION = `\

CAUTION REQUIRED:
This question requires care. Do not make unsupported individualized medical decisions.
Explain limitations and uncertainty clearly. Avoid fabricating certainty.
Encourage consultation with a doctor or pharmacist when individualized assessment is needed.
Be helpful — do not refuse to engage, but be appropriately cautious.`;

/** Used INSTEAD of normal AI generation for HIGH risk / emergency. */
export const EMERGENCY_RESPONSE = `Those symptoms may require urgent medical attention. Please seek emergency medical care now — contact your local emergency services or go to the nearest emergency room immediately.

Do not delay getting help. If possible, have someone stay with you while you seek care.

I'm not able to properly assess or diagnose what you're experiencing through chat — please get in-person medical evaluation right away.`;


// =============================================================================
// SYSTEM INSTRUCTION BUILDER
// =============================================================================

export interface InstructionContext {
  riskLevel: HealthRiskLevel;
  intent: HealthIntent;
  pregnancyContext?: PregnancyContext | null;
  medicationContext?: MedicationRecord[] | null;
}

/**
 * Compose the final system instruction from modular blocks
 * based on the classified risk level, intent, pregnancy context, and active medications.
 */
export function buildSystemInstruction(ctx: InstructionContext): string {
  const parts: string[] = [BASE_INSTRUCTION];

  if (ctx.intent === "medication" || (ctx.medicationContext && ctx.medicationContext.length > 0)) {
    parts.push(MEDICATION_INSTRUCTION);
    if (ctx.medicationContext && ctx.medicationContext.length > 0) {
      parts.push(buildMedicationContext(ctx.medicationContext));
    }
  }

  if (ctx.intent === "pregnancy" || ctx.pregnancyContext) {
    parts.push(PREGNANCY_INSTRUCTION);
    if (ctx.pregnancyContext) {
      parts.push(buildPregnancyContext(ctx.pregnancyContext));
    }
  }

  if (ctx.riskLevel === "medium") {
    parts.push(MEDIUM_RISK_INSTRUCTION);
  }

  return parts.join("\n");
}


// =============================================================================
// ERROR CLASS
// =============================================================================

export class GrodAIError extends Error {
  constructor(
    message: string,
    public readonly code: "NO_API_KEY" | "API_ERROR" | "SAFETY_BLOCK" | "EMPTY_RESPONSE"
  ) {
    super(message);
    this.name = "GrodAIError";
  }
}


// =============================================================================
// MAIN GEMINI CALL
// =============================================================================

export interface SendOptions {
  riskLevel: HealthRiskLevel;
  intent: HealthIntent;
  pregnancyContext?: PregnancyContext | null;
  medicationContext?: MedicationRecord[] | null;
}

/**
 * Send the conversation to Gemini with the appropriate modular system
 * instruction derived from the safety classifier result, pregnancy context, and medication context.
 *
 * Server-only. Never call from client components.
 */
export async function sendToGemini(
  messages: ChatMessage[],
  options: SendOptions = { riskLevel: "low", intent: "unknown" }
): Promise<string> {
  const apiKey = process.env.GROD_AI_API_KEY;
  if (!apiKey) {
    throw new GrodAIError(
      "GROD_AI_API_KEY is not set. Add it to .env.local.",
      "NO_API_KEY"
    );
  }

  const systemInstruction = buildSystemInstruction(options);

  const ai = new GoogleGenAI({ apiKey });

  const history = messages.slice(0, -1).map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));

  const lastMessage = messages[messages.length - 1];
  if (!lastMessage || lastMessage.role !== "user") {
    throw new GrodAIError("Last message must be from the user.", "API_ERROR");
  }

  try {
    const chat = ai.chats.create({
      model: MODEL_NAME,
      config: {
        systemInstruction,
        safetySettings: SAFETY_SETTINGS,
      },
      history,
    });

    const result = await chat.sendMessage({ message: lastMessage.content });

    const finishReason = result.candidates?.[0]?.finishReason;
    if (finishReason === "SAFETY") {
      throw new GrodAIError("Response blocked by safety filter.", "SAFETY_BLOCK");
    }

    const text = result.text;
    if (!text || text.trim().length === 0) {
      throw new GrodAIError("Empty response from AI.", "EMPTY_RESPONSE");
    }

    return text.trim();
  } catch (err: unknown) {
    if (err instanceof GrodAIError) throw err;

    const errMsg = err instanceof Error ? err.message : String(err);
    if (errMsg.toLowerCase().includes("safety")) {
      throw new GrodAIError("Response blocked by safety filter.", "SAFETY_BLOCK");
    }

    throw err;
  }
}
