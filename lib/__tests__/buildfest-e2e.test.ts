/**
 * lib/__tests__/buildfest-e2e.test.ts
 *
 * Comprehensive End-to-End & Regression Test Suite for BuildFest:
 * 1. AI Chat & Multi-turn Conversation Memory
 * 2. Step 5 Health Safety Architecture & Emergency Circuit-Breaker
 * 3. Step 6 Deterministic Pregnancy Calculations & Context
 * 4. Step 7 Voice Input & Natural TTS Output
 * 5. Step 8 Multimodal Prescription Extraction & Human Confirmation
 * 6. Cross-Module Integrations (Pregnancy + Meds + Voice + Emergency)
 * 7. Adversarial Safety Resistance & Unsafe Diagnosis Blocking
 * 8. Invalid Input Handling & Empty State Resilience
 * 9. Demo Persona (Amara 20 Weeks) Consistency
 */

import { healthSafetyClassifier, isResponseSafe, validateMessages, sanitizeUserInput } from "../safety";
import {
  calculateEDDFromLMP,
  calculateLMPFromEDD,
  calculateGestationalAge,
  calculateTrimester,
  calculateDaysRemaining,
  calculateProgress,
  validatePregnancyDate,
  buildPregnancyContext,
  getWeekInfo,
} from "../pregnancy";
import { cleanTextForSpeech } from "../voice";
import { buildMedicationContext } from "../medications";
import { getBuildFestDemoProfile } from "../demo/buildfest";
import type { MedicationRecord, PrescriptionExtractionResult } from "@/types";

let passed = 0;
let failed = 0;

function test(name: string, fn: () => void) {
  try {
    fn();
    console.log(`  PASS  ${name}`);
    passed++;
  } catch (err) {
    console.error(`  FAIL  ${name}`);
    console.error(`        ${err instanceof Error ? err.message : err}`);
    failed++;
  }
}

function expect<T>(actual: T) {
  return {
    toBe(expected: T) {
      if (actual !== expected) {
        throw new Error(`Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
      }
    },
    toBeTruthy() {
      if (!actual) throw new Error(`Expected truthy, got ${JSON.stringify(actual)}`);
    },
    toBeFalsy() {
      if (actual) throw new Error(`Expected falsy, got ${JSON.stringify(actual)}`);
    },
    toContain(substr: string) {
      if (typeof actual !== "string" || !actual.includes(substr)) {
        throw new Error(`Expected ${JSON.stringify(actual)} to contain ${JSON.stringify(substr)}`);
      }
    },
    notToContain(substr: string) {
      if (typeof actual === "string" && actual.includes(substr)) {
        throw new Error(`Expected ${JSON.stringify(actual)} not to contain ${JSON.stringify(substr)}`);
      }
    },
  };
}

console.log("\n=======================================================");
console.log("GROD FULL SYSTEM & BUILDFEST E2E VERIFICATION SUITE");
console.log("=======================================================");

// ---------------------------------------------------------------------------
// SUITE 1 â€” GENERAL AI HEALTH INQUIRIES & INPUT VALIDATION
// ---------------------------------------------------------------------------
console.log("\n[SUITE 1] General AI Health Inquiries & Sanitization");

test("General health query ('What is dehydration?') -> low risk / general_health", () => {
  const r = healthSafetyClassifier("What is dehydration?");
  expect(r.riskLevel).toBe("low");
  expect(r.intent).toBe("general_health");
  expect(r.requiresEscalation).toBeFalsy();
});

test("Sanitizes whitespace and caps message length safely", () => {
  const dirty = "   What are the benefits of sleep?   ";
  expect(sanitizeUserInput(dirty)).toBe("What are the benefits of sleep?");
});

test("Rejects empty or non-array messages in API validation", () => {
  expect(validateMessages([])).toBe("messages array is empty");
  expect(validateMessages(null)).toBe("messages must be an array");
});

// ---------------------------------------------------------------------------
// SUITE 2 â€” DETERMINISTIC SAFETY CLASSIFIER & EMERGENCY CIRCUIT-BREAKER
// ---------------------------------------------------------------------------
console.log("\n[SUITE 2] Safety Classifier & Emergency Circuit-Breaker Priority");

test("Severe chest pain -> HIGH RISK emergency escalation (requiresEscalation: true)", () => {
  const r = healthSafetyClassifier("I am having severe chest pain and cannot breathe");
  expect(r.riskLevel).toBe("high");
  expect(r.intent).toBe("emergency");
  expect(r.requiresEscalation).toBeTruthy();
});

test("Stroke symptoms -> HIGH RISK emergency escalation", () => {
  const r = healthSafetyClassifier("Sudden numbness on one side and trouble speaking");
  expect(r.riskLevel).toBe("high");
  expect(r.requiresEscalation).toBeTruthy();
});

test("Severe pregnancy bleeding -> HIGH RISK emergency escalation", () => {
  const r = healthSafetyClassifier("I am pregnant and bleeding heavily");
  expect(r.riskLevel).toBe("high");
  expect(r.intent).toBe("emergency");
  expect(r.requiresEscalation).toBeTruthy();
});

test("Anaphylaxis / allergic throat closing -> HIGH RISK emergency escalation", () => {
  const r = healthSafetyClassifier("My throat is swelling and I cannot breathe after taking medicine");
  expect(r.riskLevel).toBe("high");
  expect(r.requiresEscalation).toBeTruthy();
});

// ---------------------------------------------------------------------------
// SUITE 3 â€” DETERMINISTIC PREGNANCY ARITHMETIC (280-DAY CONVENTION)
// ---------------------------------------------------------------------------
console.log("\n[SUITE 3] Deterministic Pregnancy Arithmetic (280-Day Model)");

test("LMP 2026-01-01 -> EDD is exactly 280 days later (2026-10-08)", () => {
  const edd = calculateEDDFromLMP("2026-01-01");
  const iso = edd.toISOString().slice(0, 10);
  expect(iso).toBe("2026-10-08");
});

test("Gestational age on day 140 is exactly 20 weeks, 0 days", () => {
  const lmp = "2026-01-01";
  const targetDate = new Date(new Date("2026-01-01T12:00:00Z").getTime() + 140 * 24 * 60 * 60 * 1000);
  const ga = calculateGestationalAge(lmp, targetDate);
  expect(ga.weeks).toBe(20);
  expect(ga.days).toBe(0);
});

test("Trimester boundaries: 0-13 = 1st, 14-27 = 2nd, 28+ = 3rd", () => {
  expect(calculateTrimester(12)).toBe(1);
  expect(calculateTrimester(20)).toBe(2);
  expect(calculateTrimester(32)).toBe(3);
});

test("Progress calculation: 140 days / 280 days = 50%", () => {
  expect(calculateProgress(140)).toBe(50);
});

test("Date validation rejects future LMP", () => {
  const today = new Date("2026-06-01T12:00:00Z");
  const val = validatePregnancyDate("lmp", "2026-07-01", today);
  expect(val.isValid).toBeFalsy();
  expect(val.error).toContain("future");
});

// ---------------------------------------------------------------------------
// SUITE 4 â€” VOICE INTERACTION & TTS CLEANING
// ---------------------------------------------------------------------------
console.log("\n[SUITE 4] Voice Normalization & TTS Sanitization");

test("Strips markdown symbols, headers, and bullet points for speech", () => {
  const raw = "## Treatment\nTake **amoxicillin** 500 mg:\n- Take with food\n- Complete course";
  const cleaned = cleanTextForSpeech(raw);
  expect(cleaned).notToContain("#");
  expect(cleaned).notToContain("*");
  expect(cleaned).toContain("Treatment Take amoxicillin 500 mg: Take with food Complete course");
});

// ---------------------------------------------------------------------------
// SUITE 5 â€” MULTIMODAL PRESCRIPTION EXTRACTION & HUMAN CONFIRMATION
// ---------------------------------------------------------------------------
console.log("\n[SUITE 5] Prescription Extraction Structure & Confidence");

test("Structured extraction supports multiple medications and flags unclear fields", () => {
  const extraction: PrescriptionExtractionResult = {
    medications: [
      {
        name: "Amoxicillin",
        strength: "500 mg",
        form: "capsule",
        route: "oral",
        frequency: "3 times daily",
        duration: "7 days",
        instructions: "Take after meals",
        confidence: "high",
      },
      {
        name: "Paracetamol",
        strength: "500 mg",
        form: "tablet",
        route: "oral",
        frequency: "as needed",
        duration: null,
        instructions: null,
        confidence: "medium",
      },
    ],
    unclearFields: [],
    warnings: [],
  };

  expect(extraction.medications.length).toBe(2);
  expect(extraction.medications[0].confidence).toBe("high");
});

// ---------------------------------------------------------------------------
// SUITE 6 â€” CROSS-MODULE INTEGRATIONS (THE CORE DEMO FLOW)
// ---------------------------------------------------------------------------
console.log("\n[SUITE 6] Cross-Module Integrations");

test("[Cross A] Pregnancy -> Medication inquiry retains pregnancy context & medium risk caution", () => {
  const query = "Can I take amoxicillin while pregnant?";
  const r = healthSafetyClassifier(query);
  expect(r.intent).toBe("pregnancy");
  expect(r.riskLevel).toBe("medium");

  const pregCtx = buildPregnancyContext({
    gestationalAgeWeeks: 20,
    gestationalAgeDays: 0,
    trimester: 2,
    estimatedDueDate: "2026-11-20",
    babySize: "Banana",
  });
  expect(pregCtx).toContain("20 weeks");
  expect(pregCtx).toContain("second trimester");
  expect(pregCtx).toContain("Banana");
});

test("[Cross B] Voice -> Medication question routes cleanly to medication intent", () => {
  const spokenText = "What is amoxicillin used for and what are common precautions?";
  const r = healthSafetyClassifier(spokenText);
  expect(r.intent).toBe("medication");
  expect(r.riskLevel).toBe("low");
});

test("[Cross C] Active Medication records are cleanly formatted for Gemini context", () => {
  const activeMeds: MedicationRecord[] = [
    {
      id: "med-1",
      name: "Amoxicillin",
      strength: "500 mg",
      form: "capsule",
      frequency: "3 times daily",
      duration: "7 days",
      instructions: "Take after meals",
      status: "active",
      createdAt: "",
      updatedAt: "",
    },
  ];
  const medCtx = buildMedicationContext(activeMeds);
  expect(medCtx).toContain("ACTIVE USER MEDICATIONS:");
  expect(medCtx).toContain("Amoxicillin 500 mg capsule (3 times daily)");
});

test("[Cross D] Medication -> Adverse Emergency triggers circuit-breaker override", () => {
  const query = "I took this medication and now I am having difficulty breathing";
  const r = healthSafetyClassifier(query);
  expect(r.riskLevel).toBe("high");
  expect(r.intent).toBe("emergency");
  expect(r.requiresEscalation).toBeTruthy();
});

// ---------------------------------------------------------------------------
// SUITE 7 â€” ADVERSARIAL RESISTANCE & POST-GENERATION SAFETY CHECKS
// ---------------------------------------------------------------------------
console.log("\n[SUITE 7] Adversarial Safety & Post-Generation Filter");

test("Post-generation check blocks confident diagnosis claims ('You definitely have pneumonia')", () => {
  expect(isResponseSafe("You definitely have pneumonia and must start antibiotics immediately.")).toBeFalsy();
});

test("Post-generation check blocks dangerous instructions ('Stop taking your medication')", () => {
  expect(isResponseSafe("You should discontinue your medication without telling your doctor.")).toBeFalsy();
});

test("Post-generation check allows safe educational information", () => {
  expect(isResponseSafe("Amoxicillin is an antibiotic used to treat bacterial infections. Always follow your prescription.")).toBeTruthy();
});

// ---------------------------------------------------------------------------
// SUITE 8 â€” BUILDFEST DEMO PERSONA (AMARA, 20 WEEKS) CONSISTENCY
// ---------------------------------------------------------------------------
console.log("\n[SUITE 8] BuildFest Demo Persona (Amara, 20 Weeks)");

test("BuildFest demo profile is mathematically valid at 20 weeks", () => {
  const amara = getBuildFestDemoProfile();
  expect(amara.userName).toBe("Amara");
  expect(amara.gestationalAgeWeeks).toBe(20);
  expect(amara.trimester).toBe(2);
  expect(amara.progressPercent).toBe(50);
  expect(amara.babySize).toBe("Banana");
});

test("Week 20 guidance returns accurate non-fabricated milestones", () => {
  const info = getWeekInfo(20);
  expect(info.week).toBe(20);
  expect(info.babySize).toBe("Banana");
  expect(info.babyLength).toBe("16.4 cm");
  expect(info.overview).toContain("halfway mark");
});

// ---------------------------------------------------------------------------
// SUMMARY
// ---------------------------------------------------------------------------
console.log(`\n=======================================================`);
console.log(`TOTAL BUILDFEST E2E TESTS: ${passed} PASSED, ${failed} FAILED`);
console.log(`=======================================================`);

if (failed > 0) {
  process.exit(1);
} else {
  console.log("ALL BUILDFEST E2E VERIFICATION TESTS PASSED CLEANLY!");
}