/**
 * lib/demo/buildfest.ts
 *
 * BuildFest Live Demonstration Scenario & Safe Fictional Data.
 *
 * Fictional Persona:
 * - User: "Amara"
 * - Stage: 20 weeks pregnant (Trimester 2)
 * - Due Date: Deterministically calculated (140 days remaining from today)
 * - Active Medications: Amoxicillin 500 mg, Paracetamol 500 mg
 * - Symptoms: Mild morning nausea, lower back tightness
 * - Notes: Antenatal visit with Dr. Chioma
 *
 * All data is strictly fictional â€” no real patient records or personal data.
 */

import type { PregnancyProfile, MedicationRecord, PregnancySymptom, PregnancyNote } from "@/types";
import {
  formatDateISO,
  calculateEDDFromLMP,
  createPregnancyProfile,
  saveStoredPregnancyProfile,
  saveStoredSymptoms,
  saveStoredNotes,
} from "@/lib/pregnancy";
import { saveStoredMedications } from "@/lib/medications";
import { saveStoredVoicePreference } from "@/lib/voice";

/** Generate the Amara BuildFest demo profile */
export function getBuildFestDemoProfile(): PregnancyProfile {
  const today = new Date();
  // 20 weeks (140 days) ago for LMP
  const lmpDate = new Date(today.getTime() - 20 * 7 * 24 * 60 * 60 * 1000);
  const lmpISO = formatDateISO(lmpDate);
  const edd = calculateEDDFromLMP(lmpDate);
  const eddISO = formatDateISO(edd);

  return {
    pregnancyStatus: "pregnant",
    userName: "Amara",
    lastMenstrualPeriod: lmpISO,
    estimatedDueDate: eddISO,
    gestationalAgeWeeks: 20,
    gestationalAgeDays: 0,
    trimester: 2,
    daysElapsed: 140,
    daysRemaining: 140,
    progressPercent: 50,
    babySize: "Banana",
    babyLength: "16.4 cm",
    notes: "Second trimester check-in",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

/** Demo symptoms */
export const BUILDFEST_DEMO_SYMPTOMS: PregnancySymptom[] = [
  {
    id: "sym-demo-1",
    name: "Morning nausea",
    date: "Today",
    severity: "Mild",
    note: "Settles after breakfast and cold water",
  },
  {
    id: "sym-demo-2",
    name: "Lower back discomfort",
    date: "Yesterday",
    severity: "Mild",
    note: "Improved after gentle walking",
  },
];

/** Demo notes */
export const BUILDFEST_DEMO_NOTES: PregnancyNote[] = [
  {
    id: "note-demo-1",
    title: "Upcoming Antenatal Check",
    content: "Routine 20-week anatomy scan & consultation with Dr. Chioma next Tuesday at 10:00 AM.",
    date: "Today",
  },
  {
    id: "note-demo-2",
    title: "Questions for Doctor",
    content: "Ask about iron supplement adjustment and safe sleep positioning.",
    date: "2 days ago",
  },
];

/** Demo medications */
export const BUILDFEST_DEMO_MEDICATIONS: MedicationRecord[] = [
  {
    id: "med-demo-1",
    name: "Amoxicillin",
    genericName: "Amoxicillin Trihydrate",
    strength: "500 mg",
    form: "capsule",
    route: "oral",
    frequency: "3 times daily",
    duration: "7 days",
    startDate: formatDateISO(new Date()),
    scheduledTimes: ["08:00", "14:00", "20:00"],
    instructions: "Take after meals with water. Complete full course.",
    prescribedBy: "Dr. Chioma",
    status: "active",
    confidence: "high",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "med-demo-2",
    name: "Paracetamol",
    genericName: "Acetaminophen",
    strength: "500 mg",
    form: "tablet",
    route: "oral",
    frequency: "As needed (max 4 times daily)",
    duration: "Ongoing",
    instructions: "For mild headache or back discomfort.",
    status: "active",
    confidence: "high",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

/**
 * Load the complete BuildFest demo state into localStorage and return fresh profile.
 */
export function loadBuildFestDemoState(): PregnancyProfile {
  const profile = getBuildFestDemoProfile();
  saveStoredPregnancyProfile(profile);
  saveStoredSymptoms(BUILDFEST_DEMO_SYMPTOMS);
  saveStoredNotes(BUILDFEST_DEMO_NOTES);
  saveStoredMedications(BUILDFEST_DEMO_MEDICATIONS);
  saveStoredVoicePreference(true);
  return profile;
}

/**
 * Clear all stored data to test clean/empty onboarding state.
 */
export function clearAllDemoState(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem("grod_pregnancy_profile");
  localStorage.removeItem("grod_pregnancy_symptoms");
  localStorage.removeItem("grod_pregnancy_notes");
  localStorage.removeItem("grod_medications");
  localStorage.removeItem("grod_voice_auto_speak");
}

/**
 * Clean SVG-based Demo Prescription Image Data URL
 * Can be used to test or demo prescription scanning directly in the browser.
 */
export function getSamplePrescriptionDataUrl(): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400" style="background:#ffffff;font-family:sans-serif;">
    <rect width="600" height="400" fill="#fafafa" stroke="#cccccc" stroke-width="2"/>
    <rect x="20" y="20" width="560" height="60" fill="#0f172a" rx="8"/>
    <text x="40" y="55" fill="#14b8a6" font-size="20" font-weight="bold">ST. JUDE HEALTH CLINIC</text>
    <text x="40" y="70" fill="#94a3b8" font-size="12">Maternal &amp; Primary Healthcare â€¢ Dr. Chioma Okafor, MD</text>
    <text x="40" y="110" fill="#334155" font-size="14"><strong>Patient:</strong> Amara Okafor | <strong>Age:</strong> 29 | <strong>Date:</strong> 24 Aug 2026</text>
    <line x1="20" y1="130" x2="580" y2="130" stroke="#e2e8f0" stroke-width="2"/>
    <text x="40" y="170" fill="#0f172a" font-size="22" font-weight="bold">Rx</text>
    <text x="80" y="170" fill="#0f172a" font-size="18" font-weight="bold">1. Amoxicillin 500 mg Capsules</text>
    <text x="100" y="195" fill="#475569" font-size="14">Sig: Take 1 capsule three (3) times daily by mouth after food</text>
    <text x="100" y="215" fill="#475569" font-size="14">Mitte: 21 capsules (7 days course)</text>
    <text x="80" y="260" fill="#0f172a" font-size="18" font-weight="bold">2. Paracetamol 500 mg Tablets</text>
    <text x="100" y="285" fill="#475569" font-size="14">Sig: Take 1 tablet as needed for pain (Max 4 times daily)</text>
    <line x1="20" y1="330" x2="580" y2="330" stroke="#e2e8f0" stroke-width="1"/>
    <text x="40" y="360" fill="#64748b" font-size="12">Doctor's Signature: <em>Dr. Chioma Okafor</em></text>
    <text x="450" y="360" fill="#ef4444" font-size="11" font-weight="bold">[DEMO SAMPLE ONLY]</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}