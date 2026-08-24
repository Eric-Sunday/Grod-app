/**
 * lib/medications/index.ts
 * Unified entry point for the medication management & intelligence module.
 */

import type { MedicationRecord } from "@/types";

export * from "./storage";

/**
 * Format active medications context string for Gemini system instruction injection.
 */
export function buildMedicationContext(medications?: MedicationRecord[]): string {
  if (!medications || medications.length === 0) return "";

  const activeMeds = medications.filter((m) => m.status === "active");
  if (activeMeds.length === 0) return "";

  const lines = [
    "\nACTIVE USER MEDICATIONS:",
    ...activeMeds.map((m) => {
      const details = [
        m.name,
        m.strength,
        m.form,
        m.frequency ? `(${m.frequency})` : "",
        m.instructions ? `• Instructions: ${m.instructions}` : "",
      ]
        .filter(Boolean)
        .join(" ");
      return `- ${details}`;
    }),
  ];

  return lines.join("\n");
}