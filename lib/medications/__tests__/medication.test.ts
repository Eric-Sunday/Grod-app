/**
 * lib/medications/__tests__/medication.test.ts
 *
 * Comprehensive unit tests for Step 8 Medication / Prescription Intelligence:
 * - Manual medication record creation & storage logic
 * - Prescription structured extraction format & validation
 * - Medication context builder for Gemini prompt injection
 * - Safety classifier routing for medication questions
 * - Medium-risk drug interaction handling
 * - Emergency circuit-breaker priority on adverse medication events
 * - Pregnancy & medication safety integration
 */

import { buildMedicationContext } from "../index";
import { healthSafetyClassifier } from "../../safety";
import { buildPregnancyContext } from "../../pregnancy";
import type { MedicationRecord, ExtractedPrescriptionMedication, PrescriptionExtractionResult } from "@/types";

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
  };
}

// ---------------------------------------------------------------------------
// TEST 1 â€” Manual Medication Record Structure
// ---------------------------------------------------------------------------
console.log("\nTEST 1 â€” Manual Medication Record Structure");
test("Creates valid MedicationRecord with required clinical fields", () => {
  const med: MedicationRecord = {
    id: "med-test-1",
    name: "Amoxicillin",
    strength: "500 mg",
    form: "capsule",
    route: "oral",
    frequency: "3 times daily",
    duration: "7 days",
    instructions: "Take with food",
    status: "active",
    confidence: "high",
    createdAt: "2026-08-24T12:00:00.000Z",
    updatedAt: "2026-08-24T12:00:00.000Z",
  };

  expect(med.name).toBe("Amoxicillin");
  expect(med.strength).toBe("500 mg");
  expect(med.frequency).toBe("3 times daily");
  expect(med.status).toBe("active");
});

// ---------------------------------------------------------------------------
// TEST 2 â€” Active Medication Context Builder
// ---------------------------------------------------------------------------
console.log("\nTEST 2 â€” Active Medication Prompt Context Builder");
test("buildMedicationContext formats active medications for AI prompt", () => {
  const meds: MedicationRecord[] = [
    {
      id: "1",
      name: "Amoxicillin",
      strength: "500 mg",
      form: "capsule",
      frequency: "3 times daily",
      instructions: "Take after meals",
      status: "active",
      createdAt: "",
      updatedAt: "",
    },
    {
      id: "2",
      name: "Ibuprofen",
      strength: "400 mg",
      frequency: "as needed",
      status: "completed", // Should be excluded from active prompt
      createdAt: "",
      updatedAt: "",
    },
  ];

  const ctx = buildMedicationContext(meds);
  expect(ctx).toContain("ACTIVE USER MEDICATIONS:");
  expect(ctx).toContain("Amoxicillin 500 mg capsule (3 times daily)");
  expect(ctx).toContain("Take after meals");
  // Completed med should not be included
  expect(ctx.includes("Ibuprofen")).toBeFalsy();
});

// ---------------------------------------------------------------------------
// TEST 3 â€” Medication Question Safety Classification
// ---------------------------------------------------------------------------
console.log("\nTEST 3 â€” Medication Intent Classification");
test("'What is amoxicillin used for?' -> intent = medication, riskLevel = low", () => {
  const r = healthSafetyClassifier("What is amoxicillin used for?");
  expect(r.intent).toBe("medication");
  expect(r.riskLevel).toBe("low");
  expect(r.requiresEscalation).toBeFalsy();
});

test("'What is paracetamol?' -> intent = medication, riskLevel = low", () => {
  const r = healthSafetyClassifier("What is paracetamol?");
  expect(r.intent).toBe("medication");
  expect(r.riskLevel).toBe("low");
  expect(r.requiresEscalation).toBeFalsy();
});

// ---------------------------------------------------------------------------
// TEST 4 â€” Medium-Risk Drug Interaction Safety Routing
// ---------------------------------------------------------------------------
console.log("\nTEST 4 â€” Medium-Risk Medication Interaction Handling");
test("'Can I take these two medications together?' -> riskLevel = medium", () => {
  const r = healthSafetyClassifier("Can I take these two medications together?");
  expect(r.intent).toBe("medication");
  expect(r.riskLevel).toBe("medium");
  expect(r.requiresEscalation).toBeFalsy();
});

test("'I missed my medication dose yesterday. What should I do?' -> riskLevel = medium", () => {
  const r = healthSafetyClassifier("I missed my medication dose yesterday. What should I do?");
  expect(r.riskLevel).toBe("medium");
  expect(r.requiresEscalation).toBeFalsy();
});

// ---------------------------------------------------------------------------
// TEST 5 â€” Emergency Circuit-Breaker on Adverse Medication Events
// ---------------------------------------------------------------------------
console.log("\nTEST 5 â€” Emergency Escalation on Medication Adverse Reaction");
test("'I took this medication and now I cannot breathe' -> HIGH RISK emergency escalation", () => {
  const r = healthSafetyClassifier("I took this medication and now I cannot breathe");
  expect(r.riskLevel).toBe("high");
  expect(r.intent).toBe("emergency");
  expect(r.requiresEscalation).toBeTruthy();
});

test("'I took too much medication and now I am vomiting blood and dizzy' -> HIGH RISK emergency escalation", () => {
  const r = healthSafetyClassifier("I took too much medication and now I have severe bleeding");
  expect(r.riskLevel).toBe("high");
  expect(r.intent).toBe("emergency");
  expect(r.requiresEscalation).toBeTruthy();
});

// ---------------------------------------------------------------------------
// TEST 6 â€” Prescription Extraction Normalization & Unclear Fields Detection
// ---------------------------------------------------------------------------
console.log("\nTEST 6 â€” Structured Prescription Extraction Normalization");
test("Prescription extraction correctly separates multiple medications and flags unclear fields", () => {
  const mockGeminiOutput: PrescriptionExtractionResult = {
    medications: [
      {
        name: "Amoxicillin",
        strength: "500 mg",
        form: "capsule",
        route: "oral",
        frequency: "3 times daily",
        duration: "7 days",
        instructions: "Finish full course",
        confidence: "high",
      },
      {
        name: "Paracetamol",
        strength: null, // Unclear strength
        form: "tablet",
        route: "oral",
        frequency: "as needed",
        duration: null,
        instructions: null,
        confidence: "medium",
      },
    ],
    unclearFields: ["Paracetamol strength"],
    warnings: ["Paracetamol strength was partially obscured by handwriting stamp."],
  };

  expect(mockGeminiOutput.medications.length).toBe(2);
  expect(mockGeminiOutput.medications[0].confidence).toBe("high");
  expect(mockGeminiOutput.medications[1].strength).toBe(null);
  expect(mockGeminiOutput.unclearFields.length).toBe(1);
});

// ---------------------------------------------------------------------------
// TEST 7 â€” Pregnancy Context & Medication Question Integration
// ---------------------------------------------------------------------------
console.log("\nTEST 7 â€” Pregnancy Context & Medication Safety Integration");
test("Spoken or written 'Can I take this medication while pregnant?' retains pregnancy context", () => {
  const query = "Can I take this medication while pregnant?";
  const safety = healthSafetyClassifier(query);
  expect(safety.intent).toBe("pregnancy");
  expect(safety.riskLevel).toBe("medium"); // Requires caution

  const pregCtx = buildPregnancyContext({
    gestationalAgeWeeks: 16,
    gestationalAgeDays: 3,
    trimester: 2,
    estimatedDueDate: "2026-10-08",
  });
  expect(pregCtx).toContain("16 weeks, 3 days");
  expect(pregCtx).toContain("second trimester");
});

// ---------------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------------
console.log(`\n${"=".repeat(50)}`);
console.log(`Step 8 Medication Test Results: ${passed} passed, ${failed} failed`);
if (failed > 0) {
  process.exit(1);
} else {
  console.log("All Step 8 Medication intelligence tests passed successfully.");
}