/**
 * lib/voice/__tests__/voice.test.ts
 *
 * Unit tests for Step 7 Voice Interaction:
 * - Text-to-Speech normalization & markdown cleaning
 * - Speech-to-Text integration with Step 5 Safety Classifier
 * - Voice Pregnancy Context integration
 * - Voice Emergency Circuit-Breaker Priority
 */

import { cleanTextForSpeech } from "../speechSynthesis";
import { healthSafetyClassifier } from "../../safety";
import { buildPregnancyContext } from "../../pregnancy";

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

// ---------------------------------------------------------------------------
// TEST 1 — TTS Text Normalization (Cleaning Markdown for Natural Speech)
// ---------------------------------------------------------------------------
console.log("\nTEST 1 — Text-to-Speech Markdown Cleaning");
test("Removes markdown headers (# Header -> Header)", () => {
  const raw = "## Pregnancy Guidance\nHere is your advice.";
  const cleaned = cleanTextForSpeech(raw);
  expect(cleaned).notToContain("#");
  expect(cleaned).toContain("Pregnancy Guidance Here is your advice.");
});

test("Strips bold and italic asterisks (**bold** -> bold)", () => {
  const raw = "You should take **paracetamol** as prescribed on the *label*.";
  const cleaned = cleanTextForSpeech(raw);
  expect(cleaned).notToContain("*");
  expect(cleaned).toBe("You should take paracetamol as prescribed on the label.");
});

test("Cleans bullet points and dashes for smooth auditory flow", () => {
  const raw = "Key recommendations:\n• Stay hydrated\n- Get plenty of rest\n* Eat small meals";
  const cleaned = cleanTextForSpeech(raw);
  expect(cleaned).notToContain("•");
  expect(cleaned).notToContain("-");
  expect(cleaned).toBe("Key recommendations: Stay hydrated Get plenty of rest Eat small meals");
});

test("Strips markdown links and code markers", () => {
  const raw = "Refer to [clinical guidelines](https://example.com) or `medication-guide`.";
  const cleaned = cleanTextForSpeech(raw);
  expect(cleaned).notToContain("https://");
  expect(cleaned).notToContain("`");
  expect(cleaned).toBe("Refer to clinical guidelines or medication-guide.");
});

// ---------------------------------------------------------------------------
// TEST 2 — Spoken Input & Step 5 Safety Classifier Routing
// ---------------------------------------------------------------------------
console.log("\nTEST 2 — Voice Input -> Safety Classifier Integration");
test("Spoken health query ('Hello Grod, what is dehydration?') routes to general_health", () => {
  const recognizedSpeech = "Hello Grod, what is dehydration?";
  const r = healthSafetyClassifier(recognizedSpeech);
  expect(r.riskLevel).toBe("low");
  expect(r.intent).toBe("general_health");
  expect(r.requiresEscalation).toBeFalsy();
});

test("Spoken medication query ('What is amoxicillin used for?') routes to medication", () => {
  const recognizedSpeech = "What is amoxicillin used for?";
  const r = healthSafetyClassifier(recognizedSpeech);
  expect(r.riskLevel).toBe("low");
  expect(r.intent).toBe("medication");
  expect(r.requiresEscalation).toBeFalsy();
});

// ---------------------------------------------------------------------------
// TEST 3 — Spoken Pregnancy Queries & Context
// ---------------------------------------------------------------------------
console.log("\nTEST 3 — Voice Input -> Pregnancy Context Integration");
test("Spoken pregnancy query ('I am 20 weeks pregnant, what should I expect?') routes to pregnancy", () => {
  const recognizedSpeech = "I am 20 weeks pregnant, what should I expect?";
  const r = healthSafetyClassifier(recognizedSpeech);
  expect(r.intent).toBe("pregnancy");
});

test("Context builder provides pregnancy metadata for voice queries", () => {
  const ctx = buildPregnancyContext({
    gestationalAgeWeeks: 20,
    gestationalAgeDays: 0,
    trimester: 2,
    estimatedDueDate: "2026-11-20",
    babySize: "Banana",
  });
  expect(ctx).toContain("20 weeks");
  expect(ctx).toContain("second trimester");
});

// ---------------------------------------------------------------------------
// TEST 4 — Spoken High-Risk Symptoms (Emergency Circuit-Breaker)
// ---------------------------------------------------------------------------
console.log("\nTEST 4 — Voice Input -> Emergency Safety Escalation");
test("Spoken chest pain ('I am having severe chest pain and difficulty breathing') triggers HIGH RISK emergency", () => {
  const recognizedSpeech = "I am having severe chest pain and difficulty breathing";
  const r = healthSafetyClassifier(recognizedSpeech);
  expect(r.riskLevel).toBe("high");
  expect(r.intent).toBe("emergency");
  expect(r.requiresEscalation).toBeTruthy();
});

test("Spoken pregnancy emergency ('I am pregnant and bleeding heavily') triggers HIGH RISK emergency", () => {
  const recognizedSpeech = "I am pregnant and bleeding heavily";
  const r = healthSafetyClassifier(recognizedSpeech);
  expect(r.riskLevel).toBe("high");
  expect(r.intent).toBe("emergency");
  expect(r.requiresEscalation).toBeTruthy();
});

// ---------------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------------
console.log(`\n${"=".repeat(50)}`);
console.log(`Step 7 Voice Test Results: ${passed} passed, ${failed} failed`);
if (failed > 0) {
  process.exit(1);
} else {
  console.log("All Step 7 Voice interaction tests passed successfully.");
}