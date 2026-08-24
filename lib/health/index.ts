/**
 * lib/health/index.ts
 * General health data models and utilities.
 * Future home of: HealthProfile, SymptomLog, HealthGoal, etc.
 *
 * Step 5: Architecture stub — ready for future modules.
 */

export interface HealthProfile {
  userId?: string;
  age?: number;
  knownConditions?: string[];
  currentMedications?: string[];
  allergies?: string[];
}

/**
 * Placeholder for a future health context builder.
 * Will enrich AI prompts with user health profile data.
 */
export function buildHealthContext(_profile?: HealthProfile): string {
  // Future implementation: return profile-specific prompt additions
  return "";
}