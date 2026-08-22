"use client";

import React, { useState } from "react";
import type { AppMode, GrodOrbState } from "@/types";
import { GrodOrb } from "./GrodOrb";
import { ModeSelector } from "./ModeSelector";
import { Card, CardTitle, CardDescription, CardHeader } from "../ui/Card";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";
import { Input } from "../ui/Input";
import { CircularProgress } from "../ui/Progress";
import { HealthMetric } from "./HealthMetric";
import { InsightCard } from "./InsightCard";

export function GrodDashboard() {
  const [activeMode, setActiveMode] = useState<AppMode>("general");
  const [orbState, setOrbState] = useState<GrodOrbState>("ready");
  const [promptInput, setPromptInput] = useState("");

  const orbStates: GrodOrbState[] = ["ready", "listening", "thinking", "responding"];

  return (
    <div className="w-full flex flex-col items-center justify-start pb-20 overflow-x-hidden">
      <div aria-hidden="true" className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div
          className="absolute -top-40 -right-40 w-[650px] h-[650px] rounded-full opacity-35 dark:opacity-20"
          style={{
            background: "radial-gradient(circle, var(--clr-brand-200) 0%, transparent 68%)",
            filter: "blur(70px)",
          }}
        />
        <div
          className="absolute -bottom-40 -left-40 w-[550px] h-[550px] rounded-full opacity-30 dark:opacity-15"
          style={{
            background: "radial-gradient(circle, var(--clr-accent-200) 0%, transparent 68%)",
            filter: "blur(80px)",
          }}
        />
        {activeMode === "dailyTrack" && (
          <div
            className="absolute top-1/3 right-10 w-[450px] h-[450px] rounded-full opacity-25 dark:opacity-10 transition-opacity duration-700"
            style={{
              background: "radial-gradient(circle, var(--clr-care-200) 0%, transparent 70%)",
              filter: "blur(90px)",
            }}
          />
        )}
      </div>

      <div className="relative z-10 w-full max-w-4xl px-4 sm:px-6 md:px-8 pt-8 sm:pt-12 flex flex-col items-center text-center">
        <section aria-label="Grod AI Visual Presence" className="flex flex-col items-center mb-6">
          <GrodOrb state={orbState} size={190} />

          <div className="mt-3 flex items-center gap-1.5 p-1 bg-[var(--surface-subtle)] border border-[var(--border-subtle)] rounded-full shadow-xs">
            <span className="text-[10px] font-semibold text-[var(--text-tertiary)] uppercase tracking-wider px-2">
              Orb State:
            </span>
            {orbStates.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setOrbState(st)}
                aria-pressed={orbState === st}
                className={[
                  "text-[11px] font-medium px-2.5 py-1 rounded-full transition-all cursor-pointer capitalize",
                  orbState === st
                    ? "bg-[var(--surface-card)] text-[var(--text-primary)] font-semibold shadow-xs border border-[var(--border-subtle)]"
                    : "text-[var(--text-tertiary)] hover:text-[var(--text-primary)]",
                ].join(" ")}
              >
                {st}
              </button>
            ))}
          </div>
        </section>

        <section aria-label="Product introduction" className="mb-8 max-w-xl">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.08] mb-3">
            <span className="bg-gradient-to-r from-[var(--clr-brand-500)] via-[var(--clr-brand-400)] to-[var(--clr-accent-500)] bg-clip-text text-transparent">
              GROD
            </span>
          </h1>

          <p className="text-lg sm:text-xl font-medium text-[var(--text-primary)] leading-snug mb-2">
            Your intelligent personal health companion.
          </p>

          <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed max-w-md mx-auto">
            Warm guidance, smart tracking, and personalized insights in simple, trusted language.
          </p>
        </section>

        <section aria-label="Application mode selection" className="w-full flex justify-center mb-10">
          <ModeSelector activeMode={activeMode} onModeChange={setActiveMode} />
        </section>

        <div className="w-full transition-all duration-300">
          {activeMode === "general" ? (
            <section
              aria-label="General Mode Dashboard"
              className="w-full space-y-8 animate-fade-in text-left"
            >
              <div className="bg-[var(--surface-card)] border border-[var(--border-subtle)] rounded-[var(--radius-2xl)] p-6 sm:p-8 shadow-[var(--shadow-md)]">
                <div className="max-w-2xl mb-6">
                  <Badge variant="brand" size="sm" dot className="mb-2.5">
                    Conversational Health Care
                  </Badge>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)] mb-2">
                    How can Grod help today?
                  </h2>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                    Ask questions, understand your health, and get guidance in simple, safe language.
                  </p>
                </div>

                <div className="relative flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                  <div className="flex-1">
                    <Input
                      placeholder="Ask Grod about symptoms, medications, nutrition, or wellness..."
                      value={promptInput}
                      onChange={(e) => setPromptInput(e.target.value)}
                      leftIcon={
                        <svg
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <circle cx="11" cy="11" r="8" />
                          <line x1="21" y1="21" x2="16.65" y2="16.65" />
                        </svg>
                      }
                      aria-label="Ask Grod a health question"
                    />
                  </div>
                  <Button
                    variant="primary"
                    size="md"
                    rightIcon={
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <line x1="22" y1="2" x2="11" y2="13" />
                        <polygon points="22 2 15 22 11 13 2 9 22 2" />
                      </svg>
                    }
                  >
                    Ask Grod
                  </Button>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
                    Quick Health Categories
                  </h3>
                  <span className="text-xs text-[var(--text-tertiary)]">Interactive preview</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  <Card variant="interactive" padding="sm" className="space-y-2">
                    <div className="w-9 h-9 rounded-[var(--radius-md)] bg-[var(--clr-brand-50)] text-[var(--clr-brand-600)] dark:bg-[var(--clr-brand-950)] dark:text-[var(--clr-brand-300)] flex items-center justify-center">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z" />
                        <path d="m8.5 8.5 7 7" />
                      </svg>
                    </div>
                    <CardTitle className="text-sm">Medication Guidance</CardTitle>
                    <CardDescription className="text-xs">
                      Check interactions, safe timing, and doctor-prescribed dosage information.
                    </CardDescription>
                  </Card>

                  <Card variant="interactive" padding="sm" className="space-y-2">
                    <div className="w-9 h-9 rounded-[var(--radius-md)] bg-[var(--clr-accent-50)] text-[var(--clr-accent-600)] dark:bg-[var(--clr-accent-800)]/30 dark:text-[var(--clr-accent-300)] flex items-center justify-center">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                      </svg>
                    </div>
                    <CardTitle className="text-sm">Symptom Clarifier</CardTitle>
                    <CardDescription className="text-xs">
                      Describe body changes and discomforts to receive calm, simplified context.
                    </CardDescription>
                  </Card>

                  <Card variant="interactive" padding="sm" className="space-y-2">
                    <div className="w-9 h-9 rounded-[var(--radius-md)] bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300 flex items-center justify-center">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8Z" />
                        <path d="M12 6v6l4 2" />
                      </svg>
                    </div>
                    <CardTitle className="text-sm">Nutrition & Energy</CardTitle>
                    <CardDescription className="text-xs">
                      Tailored food insights suited to your lifestyle, vitamins, and energy needs.
                    </CardDescription>
                  </Card>

                  <Card variant="interactive" padding="sm" className="space-y-2">
                    <div className="w-9 h-9 rounded-[var(--radius-md)] bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-300 flex items-center justify-center">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M18 8h1a4 4 0 0 1 0 8h-1" />
                        <path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z" />
                        <line x1="6" y1="1" x2="6" y2="4" />
                        <line x1="10" y1="1" x2="10" y2="4" />
                        <line x1="14" y1="1" x2="14" y2="4" />
                      </svg>
                    </div>
                    <CardTitle className="text-sm">Safe Daily Movement</CardTitle>
                    <CardDescription className="text-xs">
                      Gentle posture, stretching, and physical recovery guidelines.
                    </CardDescription>
                  </Card>

                  <Card variant="interactive" padding="sm" className="space-y-2">
                    <div className="w-9 h-9 rounded-[var(--radius-md)] bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-300 flex items-center justify-center">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z" />
                        <path d="M6 6h10" />
                        <path d="M6 10h10" />
                      </svg>
                    </div>
                    <CardTitle className="text-sm">Health Education</CardTitle>
                    <CardDescription className="text-xs">
                      Demystify lab tests, medical terms, and clinical advice into plain words.
                    </CardDescription>
                  </Card>

                  <Card variant="interactive" padding="sm" className="space-y-2">
                    <div className="w-9 h-9 rounded-[var(--radius-md)] bg-rose-50 text-rose-600 dark:bg-rose-950 dark:text-rose-300 flex items-center justify-center">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                      </svg>
                    </div>
                    <CardTitle className="text-sm">Maternal Wellness</CardTitle>
                    <CardDescription className="text-xs">
                      Reassuring prenatal care and trimester milestone guidance.
                    </CardDescription>
                  </Card>
                </div>
              </div>

              <InsightCard
                type="tip"
                title="Hydration Reminder for Afternoon Heat"
                description="Staying well-hydrated helps regulate body temperature and prevents maternal fatigue. You've logged 1.2L so far — try enjoying a cool glass of water."
                timestamp="15 mins ago"
                actionLabel="Log 250ml Water"
                icon={
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
                  </svg>
                }
              />
            </section>
          ) : (
            <section
              aria-label="Daily Track Maternal Care Dashboard"
              className="w-full space-y-8 animate-fade-in text-left"
            >
              <div className="bg-gradient-to-br from-[var(--surface-card)] via-[var(--clr-care-50)] to-[var(--surface-card)] border border-[var(--clr-care-200)] rounded-[var(--radius-2xl)] p-6 sm:p-8 shadow-[var(--shadow-care)]">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                  <div className="space-y-2 max-w-lg">
                    <div className="flex items-center gap-2">
                      <Badge variant="care" size="sm" dot>
                        Maternal Care Companion
                      </Badge>
                      <span className="text-xs font-semibold text-[var(--clr-care-600)]">
                        Week 24 • Second Trimester
                      </span>
                    </div>

                    <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
                      Your baby is the size of a papaya
                    </h2>

                    <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                      Around 30cm long. Your baby&apos;s auditory system is now responding to your voice and gentle sounds around you.
                    </p>
                  </div>

                  <div className="flex items-center gap-4 bg-white/80 dark:bg-black/20 backdrop-blur-md p-4 rounded-[var(--radius-xl)] border border-[var(--clr-care-200)] flex-shrink-0">
                    <CircularProgress value={60} variant="care" label="Day 168" sublabel="of 280 days" size={88} />
                    <div className="text-left space-y-1">
                      <span className="text-xs font-semibold text-[var(--text-primary)] block">
                        60% of Pregnancy
                      </span>
                      <span className="text-[11px] text-[var(--text-tertiary)] block">
                        112 days until due date
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
                    Today&apos;s Maternal Care Checkpoints
                  </h3>
                  <Badge variant="brand" size="sm">4 of 5 Completed</Badge>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  <HealthMetric
                    title="Hydration Intake"
                    value="1.8"
                    unit="/ 2.5 Liters"
                    subtitle="Target: 10 glasses"
                    status="care"
                    statusText="72% Target"
                    progressValue={72}
                    icon={
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
                      </svg>
                    }
                  />

                  <HealthMetric
                    title="Prenatal Vitamins"
                    value="Taken"
                    unit="• 8:00 AM"
                    subtitle="Folic Acid + Iron"
                    status="optimal"
                    statusText="Completed"
                    progressValue={100}
                    icon={
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z" />
                      </svg>
                    }
                  />

                  <HealthMetric
                    title="Gentle Movement"
                    value="25"
                    unit="mins"
                    subtitle="Morning lawn walk"
                    status="optimal"
                    statusText="Target reached"
                    progressValue={100}
                    icon={
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                      </svg>
                    }
                  />

                  <HealthMetric
                    title="Antenatal Care"
                    value="In 3 days"
                    unit="• Routine"
                    subtitle="Dr. Chioma • 10:00 AM"
                    status="normal"
                    statusText="Upcoming"
                    icon={
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                        <line x1="16" y1="2" x2="16" y2="6" />
                        <line x1="8" y1="2" x2="8" y2="6" />
                        <line x1="3" y1="10" x2="21" y2="10" />
                      </svg>
                    }
                  />
                </div>
              </div>

              <Card variant="raised" padding="md" className="space-y-4">
                <CardHeader>
                  <div>
                    <CardTitle className="text-base">Daily Wellness Check-in</CardTitle>
                    <CardDescription>
                      How is your body feeling this morning? Tracking sensations helps Grod offer reassuring tips.
                    </CardDescription>
                  </div>
                  <Badge variant="subtle" size="sm">Morning Log</Badge>
                </CardHeader>
                <div className="flex flex-wrap gap-2.5 pt-1">
                  {[
                    "✨ Energetic & rested",
                    "🌿 Calm & comfortable",
                    "💧 Need more water",
                    "💤 Mild fatigue",
                    "🤰 Feeling baby kicks",
                    "🌸 Light back tightness",
                  ].map((sensation) => (
                    <button
                      key={sensation}
                      type="button"
                      className="px-3.5 py-2 text-xs font-medium rounded-[var(--radius-lg)] bg-[var(--surface-subtle)] hover:bg-[var(--clr-care-100)] hover:text-[var(--clr-care-600)] border border-[var(--border-subtle)] transition-all cursor-pointer"
                    >
                      {sensation}
                    </button>
                  ))}
                </div>
              </Card>

              <InsightCard
                type="care"
                title="Gentle Pelvic Tilt for Lower Back Relief"
                description="As your baby grows in Week 24, your center of gravity naturally shifts. Doing 5 minutes of gentle seated pelvic tilts and resting with a pillow under your knees will ease tension."
                timestamp="Today's Care Tip"
                actionLabel="View 3-Min Guide"
                icon={
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                  </svg>
                }
              />
            </section>
          )}
        </div>

        <footer className="mt-16 pt-8 border-t border-[var(--border-faint)] w-full max-w-xl text-center space-y-2">
          <p className="text-xs text-[var(--text-tertiary)] leading-relaxed">
            <strong className="font-semibold text-[var(--text-secondary)]">Grod Health Companion</strong> • AI health intelligence and daily care support. Non-diagnostic.
          </p>
          <p className="text-[11px] text-[var(--text-muted)]">
            Always consult your licensed healthcare provider or obstetrician for emergency medical conditions.
          </p>
        </footer>
      </div>
    </div>
  );
}