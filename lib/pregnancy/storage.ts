/**
 * lib/pregnancy/storage.ts
 *
 * Client-side persistence abstraction for pregnancy profile, symptoms, and notes.
 * Automatically handles SSR environments without throwing errors.
 */

import type { PregnancyProfile, PregnancySymptom, PregnancyNote } from "@/types";
import { createPregnancyProfile } from "./calculations";

const STORAGE_KEYS = {
  PROFILE: "grod_pregnancy_profile",
  SYMPTOMS: "grod_pregnancy_symptoms",
  NOTES: "grod_pregnancy_notes",
} as const;

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

/** Get stored pregnancy profile or null if not yet saved */
export function getStoredPregnancyProfile(): PregnancyProfile | null {
  if (!isBrowser()) return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PROFILE);
    if (!raw) return null;
    return JSON.parse(raw) as PregnancyProfile;
  } catch (err) {
    console.error("[Storage] Failed to read pregnancy profile:", err);
    return null;
  }
}

/** Save pregnancy profile to localStorage */
export function saveStoredPregnancyProfile(profile: PregnancyProfile): void {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
  } catch (err) {
    console.error("[Storage] Failed to save pregnancy profile:", err);
  }
}

/** Clear stored pregnancy profile */
export function clearStoredPregnancyProfile(): void {
  if (!isBrowser()) return;
  try {
    localStorage.removeItem(STORAGE_KEYS.PROFILE);
  } catch (err) {
    console.error("[Storage] Failed to clear pregnancy profile:", err);
  }
}

/** Default starter symptoms for new profiles */
const DEFAULT_SYMPTOMS: PregnancySymptom[] = [
  { id: "sym-1", name: "Morning nausea", date: "Today", severity: "Mild", note: "Mild settling by lunchtime" },
  { id: "sym-2", name: "Fatigue", date: "Yesterday", severity: "Moderate", note: "Needed afternoon rest" },
  { id: "sym-3", name: "Back discomfort", date: "2 days ago", severity: "Mild", note: "Improved after gentle walking" },
];

/** Get recorded symptoms */
export function getStoredSymptoms(): PregnancySymptom[] {
  if (!isBrowser()) return DEFAULT_SYMPTOMS;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SYMPTOMS);
    if (!raw) return DEFAULT_SYMPTOMS;
    return JSON.parse(raw) as PregnancySymptom[];
  } catch (err) {
    console.error("[Storage] Failed to read symptoms:", err);
    return DEFAULT_SYMPTOMS;
  }
}

/** Save symptoms list */
export function saveStoredSymptoms(symptoms: PregnancySymptom[]): void {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(STORAGE_KEYS.SYMPTOMS, JSON.stringify(symptoms));
  } catch (err) {
    console.error("[Storage] Failed to save symptoms:", err);
  }
}

/** Default starter notes */
const DEFAULT_NOTES: PregnancyNote[] = [
  { id: "note-1", title: "Routine Visit", content: "Antenatal appointment tomorrow at 10:00 AM with Dr. Chioma.", date: "Today" },
  { id: "note-2", title: "Questions for Doctor", content: "Ask about iron supplement adjustments and blood pressure targets.", date: "3 days ago" },
];

/** Get recorded notes */
export function getStoredNotes(): PregnancyNote[] {
  if (!isBrowser()) return DEFAULT_NOTES;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.NOTES);
    if (!raw) return DEFAULT_NOTES;
    return JSON.parse(raw) as PregnancyNote[];
  } catch (err) {
    console.error("[Storage] Failed to read notes:", err);
    return DEFAULT_NOTES;
  }
}

/** Save notes list */
export function saveStoredNotes(notes: PregnancyNote[]): void {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(notes));
  } catch (err) {
    console.error("[Storage] Failed to save notes:", err);
  }
}

/** Default initial fallback profile (Sarah, 24 weeks) */
export function getInitialFallbackProfile(): PregnancyProfile {
  return createPregnancyProfile({
    status: "pregnant",
    userName: "Sarah",
  });
}