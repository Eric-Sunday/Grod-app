/**
 * lib/medications/storage.ts
 *
 * Client-side persistence abstraction for medication records and schedules.
 * Automatically handles SSR environments without throwing errors.
 */

import type { MedicationRecord } from "@/types";

const STORAGE_KEY = "grod_medications";

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

const DEFAULT_MEDICATIONS: MedicationRecord[] = [
  {
    id: "med-1",
    name: "Amoxicillin",
    genericName: "Amoxicillin Trihydrate",
    strength: "500 mg",
    form: "capsule",
    route: "oral",
    frequency: "3 times daily",
    duration: "7 days",
    startDate: "2026-08-20",
    scheduledTimes: ["08:00", "14:00", "20:00"],
    instructions: "Take after meals with a full glass of water. Finish entire prescribed course.",
    prescribedBy: "Dr. Chioma",
    status: "active",
    confidence: "high",
    createdAt: "2026-08-20T08:00:00.000Z",
    updatedAt: "2026-08-20T08:00:00.000Z",
  },
  {
    id: "med-2",
    name: "Paracetamol",
    genericName: "Acetaminophen",
    strength: "500 mg",
    form: "tablet",
    route: "oral",
    frequency: "As needed (max 4 times daily)",
    duration: "Ongoing",
    instructions: "Take for mild pain or fever relief. Do not exceed 4000 mg in 24 hours.",
    status: "active",
    confidence: "high",
    createdAt: "2026-08-15T10:00:00.000Z",
    updatedAt: "2026-08-15T10:00:00.000Z",
  },
];

/** Get all stored medications or defaults */
export function getStoredMedications(): MedicationRecord[] {
  if (!isBrowser()) return DEFAULT_MEDICATIONS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_MEDICATIONS;
    return JSON.parse(raw) as MedicationRecord[];
  } catch (err) {
    console.error("[Storage] Failed to read medications:", err);
    return DEFAULT_MEDICATIONS;
  }
}

/** Save medications list to localStorage */
export function saveStoredMedications(medications: MedicationRecord[]): void {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(medications));
  } catch (err) {
    console.error("[Storage] Failed to save medications:", err);
  }
}

/** Add a new medication */
export function addStoredMedication(
  item: Omit<MedicationRecord, "id" | "createdAt" | "updatedAt">
): MedicationRecord {
  const now = new Date().toISOString();
  const newRecord: MedicationRecord = {
    ...item,
    id: `med-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: now,
    updatedAt: now,
  };

  const existing = getStoredMedications();
  const next = [newRecord, ...existing];
  saveStoredMedications(next);
  return newRecord;
}

/** Update an existing medication */
export function updateStoredMedication(
  id: string,
  updates: Partial<MedicationRecord>
): MedicationRecord | null {
  const existing = getStoredMedications();
  const index = existing.findIndex((m) => m.id === id);
  if (index === -1) return null;

  const updated: MedicationRecord = {
    ...existing[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  existing[index] = updated;
  saveStoredMedications(existing);
  return updated;
}

/** Delete a medication by ID */
export function deleteStoredMedication(id: string): void {
  const existing = getStoredMedications();
  const next = existing.filter((m) => m.id !== id);
  saveStoredMedications(next);
}