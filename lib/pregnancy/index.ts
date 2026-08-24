/**
 * lib/pregnancy/index.ts
 *
 * Unified entry point for the pregnancy module.
 * Re-exports calculation utilities, storage helpers, week data, and prompt builders.
 */

import type { PregnancyContext, PregnancyProfile } from "@/types";

export * from "./calculations";
export * from "./weekData";
export * from "./storage";

/**
 * Format structured pregnancy context for injection into Gemini's system instructions.
 */
export function buildPregnancyContext(context?: PregnancyContext | PregnancyProfile | null): string {
  if (!context) return "";

  const weeks = context.gestationalAgeWeeks;
  const days = context.gestationalAgeDays;
  const trimesterWord =
    context.trimester === 1 ? "first" : context.trimester === 2 ? "second" : "third";

  const parts: string[] = [
    "\nCURRENT PREGNANCY CONTEXT:",
    `- Gestational age: ${weeks} weeks${days > 0 ? `, ${days} days` : ""}`,
    `- Trimester: ${trimesterWord} trimester`,
  ];

  if ("estimatedDueDate" in context && context.estimatedDueDate) {
    parts.push(`- Estimated due date: ${context.estimatedDueDate}`);
  }

  if ("babySize" in context && context.babySize) {
    parts.push(`- Baby size comparison: ${context.babySize}`);
  }

  return parts.join("\n");
}