export type AppMode = "general" | "pregnancyTrack";

export type GrodOrbState = "ready" | "listening" | "thinking" | "responding";

export const APP_MODE_LABELS: Record<AppMode, string> = {
  general: "General Mode",
  pregnancyTrack: "Pregnancy Daily Track",
};

export const APP_MODE_DESCRIPTIONS: Record<AppMode, string> = {
  general: "Ask Grod about your health and wellness.",
  pregnancyTrack: "Manage your pregnancy wellness day by day.",
};

// -- Chat / AI types ---------------------------------------------------
export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ChatState {
  messages: ChatMessage[];
  isLoading: boolean;
  error: string | null;
}

// -- Safety / classifier types -----------------------------------------

export type HealthRiskLevel = "low" | "medium" | "high";

export type HealthIntent =
  | "general_health"
  | "medication"
  | "pregnancy"
  | "emergency"
  | "unknown";

export interface ClassificationResult {
  riskLevel: HealthRiskLevel;
  intent: HealthIntent;
  reason: string;
  requiresEscalation: boolean;
}

export interface ResponseMetadata {
  intent: HealthIntent;
  riskLevel: HealthRiskLevel;
  requiresEscalation: boolean;
}

// -- Pregnancy types (Step 6) ------------------------------------------

export type PregnancyStatus = "pregnant" | "not_pregnant" | "unsure";

export interface PregnancyProfile {
  pregnancyStatus: PregnancyStatus;
  userName?: string;
  lastMenstrualPeriod?: string; // YYYY-MM-DD
  estimatedDueDate: string;     // YYYY-MM-DD
  gestationalAgeWeeks: number;
  gestationalAgeDays: number;
  trimester: 1 | 2 | 3;
  daysElapsed: number;
  daysRemaining: number;
  progressPercent: number;
  babySize?: string;
  babyLength?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PregnancyContext {
  gestationalAgeWeeks: number;
  gestationalAgeDays: number;
  trimester: 1 | 2 | 3;
  estimatedDueDate?: string;
  babySize?: string;
}

export type SymptomSeverity = "Mild" | "Moderate" | "Severe";

export interface PregnancySymptom {
  id: string;
  name: string;
  date: string;
  severity: SymptomSeverity;
  note?: string;
}

export interface PregnancyNote {
  id: string;
  title?: string;
  content: string;
  date: string;
}

export interface WeekInfo {
  week: number;
  title: string;
  babySize: string;
  babyLength: string;
  overview: string;
  commonChanges: string[];
  generalTips: string[];
  warningSigns: string[];
}

// -- Voice types (Step 7) ----------------------------------------------

export type VoiceState = "idle" | "listening" | "processing" | "speaking" | "error";

export interface VoicePreference {
  autoSpeak: boolean;
}

// -- Medication types (Step 8) -----------------------------------------

export type MedicationStatus = "active" | "completed" | "paused";

export interface MedicationRecord {
  id: string;
  name: string;
  genericName?: string;
  strength?: string;
  form?: string; // tablet, capsule, liquid, injection, topical, etc.
  route?: string; // oral, topical, etc.
  frequency: string; // e.g. "3 times daily", "Once daily after food"
  duration?: string; // e.g. "7 days", "Ongoing"
  startDate?: string;
  endDate?: string;
  scheduledTimes?: string[]; // e.g. ["08:00", "14:00", "20:00"]
  instructions?: string;
  prescribedBy?: string;
  status: MedicationStatus;
  confidence?: "high" | "medium" | "low";
  createdAt: string;
  updatedAt: string;
}

export interface ExtractedPrescriptionMedication {
  name: string;
  strength: string | null;
  form: string | null;
  route: string | null;
  frequency: string | null;
  duration: string | null;
  instructions: string | null;
  confidence: "high" | "medium" | "low";
}

export interface PrescriptionExtractionResult {
  medications: ExtractedPrescriptionMedication[];
  unclearFields: string[];
  warnings: string[];
  rawAnalysis?: string;
}