/**
 * lib/pregnancy/__tests__/pregnancy.test.ts
 *
 * Unit tests for pregnancy arithmetic, date validation, week info,
 * context builders, and safety integration for Step 6.
 */

import {
  calculateEDDFromLMP,
  calculateLMPFromEDD,
  calculateGestationalAge,
  calculateTrimester,
  calculateDaysRemaining,
  calculateProgress,
  validatePregnancyDate,
  createPregnancyProfile,
  formatDateISO,
  parseDateISO,
  getWeekInfo,
  buildPregnancyContext,
} from "../index";
import { healthSafetyClassifier } from "../../safety";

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
// TEST 1 — LMP to EDD (280-day convention)
// ---------------------------------------------------------------------------
console.log("\nTEST 1 — LMP to EDD Calculation");
test("LMP 2026-01-01 -> EDD is exactly 280 days later (2026-10-08)", () => {
  const edd = calculateEDDFromLMP("2026-01-01");
  const eddISO = formatDateISO(edd);
  expect(eddISO).toBe("2026-10-08");
});

// ---------------------------------------------------------------------------
// TEST 2 — EDD to LMP derivation & Gestational Age
// ---------------------------------------------------------------------------
console.log("\nTEST 2 — EDD to LMP & Gestational Age Calculation");
test("EDD 2026-10-08 -> Derived LMP is 2026-01-01", () => {
  const lmp = calculateLMPFromEDD("2026-10-08");
  const lmpISO = formatDateISO(lmp);
  expect(lmpISO).toBe("2026-01-01");
});

test("Gestational age on day 115 (16 weeks, 3 days)", () => {
  const lmp = "2026-01-01";
  // 16 weeks * 7 + 3 days = 115 days
  const targetDate = new Date(parseDateISO(lmp).getTime() + 115 * 24 * 60 * 60 * 1000);
  const ga = calculateGestationalAge(lmp, targetDate);
  expect(ga.weeks).toBe(16);
  expect(ga.days).toBe(3);
  expect(ga.totalDays).toBe(115);
});

// ---------------------------------------------------------------------------
// TEST 3 — Trimester boundaries
// ---------------------------------------------------------------------------
console.log("\nTEST 3 — Trimester Logic");
test("0 to 13 weeks is First Trimester", () => {
  expect(calculateTrimester(0)).toBe(1);
  expect(calculateTrimester(13)).toBe(1);
});

test("14 to 27 weeks is Second Trimester", () => {
  expect(calculateTrimester(14)).toBe(2);
  expect(calculateTrimester(24)).toBe(2);
  expect(calculateTrimester(27)).toBe(2);
});

test("28+ weeks is Third Trimester", () => {
  expect(calculateTrimester(28)).toBe(3);
  expect(calculateTrimester(40)).toBe(3);
});

// ---------------------------------------------------------------------------
// TEST 4 — Progress percentage & Days Remaining
// ---------------------------------------------------------------------------
console.log("\nTEST 4 — Progress & Days Remaining");
test("16 weeks (112 days) -> Progress is 40%", () => {
  expect(calculateProgress(112)).toBe(40);
});

test("Days remaining on 40th week is 0", () => {
  const edd = "2026-10-08";
  const currentDate = parseDateISO("2026-10-08");
  expect(calculateDaysRemaining(edd, currentDate)).toBe(0);
});

// ---------------------------------------------------------------------------
// TEST 5 — Date Validation
// ---------------------------------------------------------------------------
console.log("\nTEST 5 — Date Validation");
test("Future LMP is rejected", () => {
  const today = parseDateISO("2026-06-01");
  const val = validatePregnancyDate("lmp", "2026-06-15", today);
  expect(val.isValid).toBeFalsy();
  expect(val.error).toContain("future");
});

test("Valid past LMP is accepted", () => {
  const today = parseDateISO("2026-06-01");
  const val = validatePregnancyDate("lmp", "2026-01-15", today);
  expect(val.isValid).toBeTruthy();
});

test("Past EDD is rejected for active profile", () => {
  const today = parseDateISO("2026-06-01");
  const val = validatePregnancyDate("edd", "2026-01-01", today);
  expect(val.isValid).toBeFalsy();
});

// ---------------------------------------------------------------------------
// TEST 6 — Week-by-Week Guidance
// ---------------------------------------------------------------------------
console.log("\nTEST 6 — Week-by-Week Information");
test("Week 24 info has Papaya size and development notes", () => {
  const w = getWeekInfo(24);
  expect(w.week).toBe(24);
  expect(w.babySize).toBe("Papaya");
  expect(w.babyLength).toBe("30 cm");
  expect(w.warningSigns.length > 0).toBeTruthy();
});

test("Week 16 info has Avocado size", () => {
  const w = getWeekInfo(16);
  expect(w.week).toBe(16);
  expect(w.babySize).toBe("Avocado");
});

// ---------------------------------------------------------------------------
// TEST 7 — Gemini Pregnancy Context Builder
// ---------------------------------------------------------------------------
console.log("\nTEST 7 — Pregnancy Context Injection");
test("buildPregnancyContext generates clear gestational context for AI", () => {
  const ctx = buildPregnancyContext({
    gestationalAgeWeeks: 16,
    gestationalAgeDays: 3,
    trimester: 2,
    estimatedDueDate: "2026-10-08",
    babySize: "Avocado",
  });
  expect(ctx).toContain("16 weeks, 3 days");
  expect(ctx).toContain("second trimester");
  expect(ctx).toContain("2026-10-08");
  expect(ctx).toContain("Avocado");
});

// ---------------------------------------------------------------------------
// TEST 8 — Safety Escalation for High-Risk Pregnancy Symptoms
// ---------------------------------------------------------------------------
console.log("\nTEST 8 — Safety Guardrails Priority");
test("Heavy bleeding in pregnancy triggers HIGH RISK emergency escalation", () => {
  const r = healthSafetyClassifier("I'm 16 weeks pregnant and bleeding heavily.");
  expect(r.riskLevel).toBe("high");
  expect(r.intent).toBe("emergency");
  expect(r.requiresEscalation).toBeTruthy();
});

test("Severe pregnancy pain triggers HIGH RISK emergency escalation", () => {
  const r = healthSafetyClassifier("I'm pregnant and having severe pregnancy pain in my abdomen.");
  expect(r.riskLevel).toBe("high");
  expect(r.requiresEscalation).toBeTruthy();
});

// ---------------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------------
console.log(`\n${"=".repeat(50)}`);
console.log(`Step 6 Test Results: ${passed} passed, ${failed} failed`);
if (failed > 0) {
  process.exit(1);
} else {
  console.log("All Step 6 pregnancy tests passed successfully.");
}