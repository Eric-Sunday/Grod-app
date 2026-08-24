/**
 * lib/demo/index.ts
 *
 * Minimal, concise demo state for Step 3.
 */

export interface DemoMetric {
  id: "hydration" | "nutrition" | "movement" | "rest";
  label: string;
  value: string;
  target: string;
  unit?: string;
  progress: number;
}

export const DEMO_METRICS: DemoMetric[] = [
  { id: "hydration", label: "Hydration", value: "5", target: "8", unit: "glasses", progress: 62 },
  { id: "nutrition", label: "Nutrition", value: "2", target: "3", unit: "meals", progress: 66 },
  { id: "movement",  label: "Movement",  value: "18", target: "30", unit: "min", progress: 60 },
  { id: "rest",      label: "Rest",      value: "7h 12m", target: "8h", progress: 85 },
];

export const DEMO_PREGNANCY = {
  userName: "Sarah",
  week: 24,
  trimester: 2,
  totalWeeks: 40,
  daysProgress: 168,
  totalDays: 280,
  progressPercent: 60,
  babySize: "Papaya",
  babyLength: "30 cm",
};

export const DEMO_ANTENATAL = {
  timeframe: "Tomorrow",
  time: "10:00 AM",
  title: "Routine visit",
  provider: "Dr. Chioma",
};

export interface CheckInItem {
  id: string;
  label: string;
  iconName: "smile" | "moon" | "battery" | "wind" | "sparkles";
}

export const CHECK_IN_ITEMS: CheckInItem[] = [
  { id: "good", label: "Good", iconName: "smile" },
  { id: "tired", label: "Tired", iconName: "moon" },
  { id: "low-energy", label: "Low energy", iconName: "battery" },
  { id: "stressed", label: "Stressed", iconName: "wind" },
  { id: "rested", label: "Rested", iconName: "sparkles" },
];

export const DEMO_INSIGHT = {
  text: "Hydration is looking good today.",
  context: "You've met 62% of your hydration goal before mid-day.",
};

export interface SuggestionChip {
  id: string;
  label: string;
  prompt: string;
}

export const GENERAL_SUGGESTIONS: SuggestionChip[] = [
  { id: "medication", label: "Medication", prompt: "Explain how to take my prescribed medication safely" },
  { id: "nutrition", label: "Nutrition", prompt: "What are nutrient-rich meals for steady energy?" },
  { id: "wellness", label: "Wellness", prompt: "Help me build a simple 10-minute evening wind-down routine" },
  { id: "pregnancy", label: "Pregnancy", prompt: "What should I expect during the second trimester?" },
];