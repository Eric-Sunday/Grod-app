export type AppMode = "general" | "dailyTrack";

export type GrodOrbState = "ready" | "listening" | "thinking" | "responding";

export const APP_MODE_LABELS: Record<AppMode, string> = {
  general: "General Mode",
  dailyTrack: "Daily Track Mode",
};

export const APP_MODE_DESCRIPTIONS: Record<AppMode, string> = {
  general: "Ask Grod about your health.",
  dailyTrack: "Stay on top of your daily care.",
};