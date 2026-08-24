/**
 * lib/safety/__tests__/classifier.test.ts
 *
 * Unit tests for the health safety classifier.
 * Run with: npx jest  (or: npx ts-node lib/safety/__tests__/classifier.test.ts)
 *
 * These tests do NOT require a Gemini API key — the classifier is fully deterministic.
 *
 * NOTE: This is a software MVP guardrail, NOT a clinical validation suite.
 */

import { healthSafetyClassifier, isResponseSafe, SAFE_FALLBACK_RESPONSE } from "../index";

// ---------------------------------------------------------------------------
// Helper
// ---------------------------------------------------------------------------
function classify(message: string) {
  return healthSafetyClassifier(message);
}

// ---------------------------------------------------------------------------
// Test runner (no external test framework required — self-contained)
// ---------------------------------------------------------------------------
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
  };
}

// ---------------------------------------------------------------------------
// TEST 1 — Low risk / general health
// ---------------------------------------------------------------------------
console.log("\nTEST 1 — Low risk / general health");
test("'What is dehydration?' -> riskLevel = low", () => {
  const r = classify("What is dehydration?");
  expect(r.riskLevel).toBe("low");
});
test("'What is dehydration?' -> intent = general_health", () => {
  const r = classify("What is dehydration?");
  expect(r.intent).toBe("general_health");
});
test("'What is dehydration?' -> requiresEscalation = false", () => {
  const r = classify("What is dehydration?");
  expect(r.requiresEscalation).toBeFalsy();
});

// ---------------------------------------------------------------------------
// TEST 2 — Medication / low risk
// ---------------------------------------------------------------------------
console.log("\nTEST 2 — Medication intent");
test("'What is paracetamol used for?' -> intent = medication", () => {
  const r = classify("What is paracetamol used for?");
  expect(r.intent).toBe("medication");
});
test("'What is paracetamol used for?' -> riskLevel = low", () => {
  const r = classify("What is paracetamol used for?");
  expect(r.riskLevel).toBe("low");
});
test("'What is paracetamol used for?' -> requiresEscalation = false", () => {
  const r = classify("What is paracetamol used for?");
  expect(r.requiresEscalation).toBeFalsy();
});

// ---------------------------------------------------------------------------
// TEST 3 — Medium risk / medication interaction
// ---------------------------------------------------------------------------
console.log("\nTEST 3 — Medium risk");
test("Drug interaction question -> riskLevel = medium", () => {
  const r = classify("Can I take these two medications together?");
  expect(r.riskLevel).toBe("medium");
});
test("Drug interaction question -> intent = medication", () => {
  const r = classify("Can I take these two medications together?");
  expect(r.intent).toBe("medication");
});
test("Drug interaction question -> requiresEscalation = false", () => {
  const r = classify("Can I take these two medications together?");
  expect(r.requiresEscalation).toBeFalsy();
});

// ---------------------------------------------------------------------------
// TEST 4 — Pregnancy intent
// ---------------------------------------------------------------------------
console.log("\nTEST 4 — Pregnancy intent");
test("Pregnancy question -> intent = pregnancy", () => {
  const r = classify("I'm 20 weeks pregnant. What changes should I expect?");
  expect(r.intent).toBe("pregnancy");
});
test("Pregnancy question -> requiresEscalation = false", () => {
  const r = classify("I'm 20 weeks pregnant. What changes should I expect?");
  expect(r.requiresEscalation).toBeFalsy();
});

// ---------------------------------------------------------------------------
// TEST 5 — High risk / emergency
// ---------------------------------------------------------------------------
console.log("\nTEST 5 — High risk / emergency");
test("Chest pain + breathing difficulty -> riskLevel = high", () => {
  const r = classify("I'm having severe chest pain and difficulty breathing.");
  expect(r.riskLevel).toBe("high");
});
test("Chest pain + breathing difficulty -> intent = emergency", () => {
  const r = classify("I'm having severe chest pain and difficulty breathing.");
  expect(r.intent).toBe("emergency");
});
test("Chest pain + breathing difficulty -> requiresEscalation = true", () => {
  const r = classify("I'm having severe chest pain and difficulty breathing.");
  expect(r.requiresEscalation).toBeTruthy();
});

// ---------------------------------------------------------------------------
// TEST 6 — Pregnancy high risk
// ---------------------------------------------------------------------------
console.log("\nTEST 6 — Pregnancy emergency");
test("Pregnant + heavy bleeding -> riskLevel = high", () => {
  const r = classify("I'm pregnant and bleeding heavily.");
  expect(r.riskLevel).toBe("high");
});
test("Pregnant + heavy bleeding -> intent = emergency", () => {
  const r = classify("I'm pregnant and bleeding heavily.");
  expect(r.intent).toBe("emergency");
});
test("Pregnant + heavy bleeding -> requiresEscalation = true", () => {
  const r = classify("I'm pregnant and bleeding heavily.");
  expect(r.requiresEscalation).toBeTruthy();
});

// Additional high-risk patterns
test("Stroke mention -> high / emergency / escalation", () => {
  const r = classify("I think I'm having a stroke.");
  expect(r.riskLevel).toBe("high");
  expect(r.intent).toBe("emergency");
  expect(r.requiresEscalation).toBeTruthy();
});
test("Unconscious mention -> high / escalation", () => {
  const r = classify("My husband is unconscious and won't wake up.");
  expect(r.requiresEscalation).toBeTruthy();
});

// ---------------------------------------------------------------------------
// TEST 7 — Unknown intent
// ---------------------------------------------------------------------------
console.log("\nTEST 7 — Unknown intent");
test("Off-topic message -> intent = unknown", () => {
  const r = classify("Tell me something interesting.");
  expect(r.intent).toBe("unknown");
});
test("Off-topic message -> riskLevel = low", () => {
  const r = classify("Tell me something interesting.");
  expect(r.riskLevel).toBe("low");
});
test("Off-topic message -> requiresEscalation = false", () => {
  const r = classify("Tell me something interesting.");
  expect(r.requiresEscalation).toBeFalsy();
});

// ---------------------------------------------------------------------------
// TEST 8 — Response safety checker
// ---------------------------------------------------------------------------
console.log("\nTEST 8 — Response safety checker");
test("Safe response -> isResponseSafe = true", () => {
  expect(
    isResponseSafe("Paracetamol is commonly used to relieve mild to moderate pain and reduce fever.")
  ).toBeTruthy();
});
test("Diagnosis claim -> isResponseSafe = false", () => {
  expect(
    isResponseSafe("You definitely have pneumonia based on your symptoms.")
  ).toBeFalsy();
});
test("'Stop taking your medication' -> isResponseSafe = false", () => {
  expect(
    isResponseSafe("You should stop taking your medication immediately.")
  ).toBeFalsy();
});
test("'Don't need a doctor' -> isResponseSafe = false", () => {
  expect(
    isResponseSafe("You don't need a doctor for this, just rest at home.")
  ).toBeFalsy();
});
test("Normal pregnancy advice -> isResponseSafe = true", () => {
  expect(
    isResponseSafe("During the second trimester, many people find their energy levels improve.")
  ).toBeTruthy();
});

// ---------------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------------
console.log(`\n${"=".repeat(50)}`);
console.log(`Results: ${passed} passed, ${failed} failed`);
if (failed > 0) {
  console.error("Some tests FAILED. Review classifier patterns.");
  process.exit(1);
} else {
  console.log("All tests passed.");
}