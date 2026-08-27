"use client";

import React, { useState } from "react";
import type { MedicationRecord } from "@/types";

export interface MedicationDashboardProps {
  medications: MedicationRecord[];
  onOpenScanModal: () => void;
  onOpenManualModal: () => void;
  onToggleStatus: (id: string, newStatus: "active" | "completed" | "paused") => void;
  onAskGrodAboutMed: (question: string) => void;
}

// â”€â”€â”€ Inline Icons â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

function PillIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10.5 20H4a2 2 0 0 1-2-2V5c0-1.1.9-2 2-2h3.93a2 2 0 0 1 1.66.9l.82 1.2a2 2 0 0 0 1.66.9H20a2 2 0 0 1 2 2v2" />
      <circle cx="17" cy="17" r="5" />
      <path d="m14.7 14.7 4.6 4.6" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

function ScanIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
      <circle cx="12" cy="13" r="4" />
    </svg>
  );
}

function ChatIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}

function ChevronRightIcon({ rotated }: { rotated?: boolean }) {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{
        transition: "transform 200ms ease",
        transform: rotated ? "rotate(90deg)" : "rotate(0deg)",
      }}
      aria-hidden="true"
    >
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}

// â”€â”€â”€ Helpers â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

function formatFrequencyDisplay(freq: string, dur?: string): string {
  // Clean up common verbose strings to concise representations
  let conciseFreq = freq;
  if (/^3\s*times\s*daily/i.test(freq)) {
    conciseFreq = "3Ã— daily";
  } else if (/^2\s*times\s*daily/i.test(freq)) {
    conciseFreq = "2Ã— daily";
  } else if (/^4\s*times\s*daily/i.test(freq)) {
    conciseFreq = "4Ã— daily";
  } else if (/^once\s*daily/i.test(freq)) {
    conciseFreq = "1Ã— daily";
  }

  if (dur && dur.toLowerCase() !== "ongoing" && dur.trim().length > 0) {
    return `${conciseFreq} Â· ${dur}`;
  }
  return conciseFreq;
}

export function MedicationDashboard({
  medications,
  onOpenScanModal,
  onOpenManualModal,
  onToggleStatus,
  onAskGrodAboutMed,
}: MedicationDashboardProps) {
  const [filter, setFilter] = useState<"active" | "completed" | "all">("active");
  const [expandedInstructions, setExpandedInstructions] = useState<Record<string, boolean>>({});

  const toggleInstructions = (id: string) => {
    setExpandedInstructions((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const activeMeds = medications.filter((m) => m.status === "active");
  const completedMeds = medications.filter((m) => m.status === "completed");

  const displayedMeds =
    filter === "active"
      ? activeMeds
      : filter === "completed"
      ? completedMeds
      : medications;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 20,
        width: "100%",
      }}
    >
      {/* â”€â”€â”€ 1. Header Row â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
          <h2
            style={{
              fontSize: 20,
              fontWeight: 700,
              color: "#ffffff",
              letterSpacing: "-0.02em",
              margin: 0,
            }}
          >
            My Medications
          </h2>
          <span
            style={{
              fontSize: 13,
              fontWeight: 500,
              color: "rgba(255, 255, 255, 0.45)",
            }}
          >
            {activeMeds.length} active
          </span>
        </div>

        {/* Action Buttons */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={onOpenManualModal}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "7px 14px",
              borderRadius: 9,
              background: "rgba(255, 255, 255, 0.05)",
              border: "1px solid rgba(255, 255, 255, 0.10)",
              color: "rgba(255, 255, 255, 0.85)",
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
              transition: "all 150ms ease",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.background = "rgba(255, 255, 255, 0.09)";
              (e.currentTarget as HTMLElement).style.color = "#ffffff";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.background = "rgba(255, 255, 255, 0.05)";
              (e.currentTarget as HTMLElement).style.color = "rgba(255, 255, 255, 0.85)";
            }}
          >
            <PlusIcon />
            <span>Add manually</span>
          </button>

          <button
            type="button"
            onClick={onOpenScanModal}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 7,
              padding: "7px 15px",
              borderRadius: 9,
              background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
              border: "none",
              color: "#ffffff",
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
              boxShadow: "0 2px 8px rgba(16, 185, 129, 0.25)",
              transition: "all 150ms ease",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.opacity = "0.92";
              (e.currentTarget as HTMLElement).style.transform = "translateY(-1px)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.opacity = "1";
              (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
            }}
          >
            <ScanIcon />
            <span>Scan prescription</span>
          </button>
        </div>
      </div>

      {/* â”€â”€â”€ 2. Compact Tabs â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          borderBottom: "1px solid rgba(255, 255, 255, 0.06)", paddingBottom: 10, overflowX: "auto", maxWidth: "100%",
        }}
      >
        {[
          { id: "active", label: `Active ${activeMeds.length}` },
          { id: "completed", label: `Completed ${completedMeds.length}` },
          { id: "all", label: `All ${medications.length}` },
        ].map((tab) => {
          const isActive = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id as any)}
              style={{
                padding: "5px 12px",
                borderRadius: 8,
                fontSize: 13,
                fontWeight: isActive ? 600 : 500,
                cursor: "pointer",
                border: isActive ? "1px solid rgba(16, 185, 129, 0.30)" : "1px solid transparent",
                background: isActive ? "rgba(16, 185, 129, 0.12)" : "transparent",
                color: isActive ? "#10b981" : "rgba(255, 255, 255, 0.45)",
                transition: "all 150ms ease",
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  (e.currentTarget as HTMLElement).style.color = "rgba(255, 255, 255, 0.85)";
                  (e.currentTarget as HTMLElement).style.background = "rgba(255, 255, 255, 0.04)";
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  (e.currentTarget as HTMLElement).style.color = "rgba(255, 255, 255, 0.45)";
                  (e.currentTarget as HTMLElement).style.background = "transparent";
                }
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* â”€â”€â”€ 3. Medication Cards List â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {displayedMeds.length === 0 ? (
          <div
            style={{
              padding: "48px 24px",
              textAlign: "center",
              borderRadius: 16,
              background: "rgba(255, 255, 255, 0.02)",
              border: "1px dashed rgba(255, 255, 255, 0.08)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 12,
            }}
          >
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: "rgba(255, 255, 255, 0.04)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "rgba(255, 255, 255, 0.3)",
              }}
            >
              <PillIcon />
            </div>
            <div>
              <p style={{ margin: 0, fontSize: 14, color: "rgba(255, 255, 255, 0.6)", fontWeight: 500 }}>
                No {filter} medications found.
              </p>
              <p style={{ margin: "4px 0 0", fontSize: 12, color: "rgba(255, 255, 255, 0.35)" }}>
                Add medications manually or scan your prescription.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenScanModal}
              style={{
                marginTop: 6,
                padding: "6px 14px",
                borderRadius: 8,
                background: "rgba(16, 185, 129, 0.10)",
                border: "1px solid rgba(16, 185, 129, 0.25)",
                color: "#10b981",
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Scan prescription
            </button>
          </div>
        ) : (
          displayedMeds.map((med) => {
            const isExpanded = !!expandedInstructions[med.id];
            const isActive = med.status === "active";
            const formattedSubtitle = [
              med.strength,
              med.form ? med.form.charAt(0).toUpperCase() + med.form.slice(1) : null,
            ]
              .filter(Boolean)
              .join(" Â· ");

            const formattedSchedule = formatFrequencyDisplay(med.frequency, med.duration);

            return (
              <div
                key={med.id}
                style={{
                  padding: "18px 20px",
                  borderRadius: 14,
                  background: "rgba(255, 255, 255, 0.03)",
                  border: "1px solid rgba(255, 255, 255, 0.07)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                  transition: "border-color 150ms ease, background 150ms ease",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.borderColor = "rgba(16, 185, 129, 0.20)";
                  (e.currentTarget as HTMLElement).style.background = "rgba(255, 255, 255, 0.04)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.borderColor = "rgba(255, 255, 255, 0.07)";
                  (e.currentTarget as HTMLElement).style.background = "rgba(255, 255, 255, 0.03)";
                }}
              >
                {/* â”€â”€ Top Row: Icon + Name / Form + Status â”€â”€ */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    gap: 12,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: 10,
                        background: isActive ? "rgba(16, 185, 129, 0.10)" : "rgba(255, 255, 255, 0.05)",
                        border: isActive ? "1px solid rgba(16, 185, 129, 0.20)" : "1px solid rgba(255, 255, 255, 0.08)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: isActive ? "#10b981" : "rgba(255, 255, 255, 0.4)",
                        flexShrink: 0,
                      }}
                    >
                      <PillIcon />
                    </div>
                    <div>
                      <h4
                        style={{
                          margin: 0,
                          fontSize: 16,
                          fontWeight: 700,
                          color: "#ffffff",
                          letterSpacing: "-0.01em",
                          lineHeight: 1.2,
                        }}
                      >
                        {med.name}
                      </h4>
                      {formattedSubtitle && (
                        <p
                          style={{
                            margin: "3px 0 0",
                            fontSize: 13,
                            color: "rgba(255, 255, 255, 0.45)",
                            fontWeight: 400,
                          }}
                        >
                          {formattedSubtitle}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Status Indicator */}
                  <div>
                    {isActive ? (
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 6,
                          padding: "3px 9px",
                          borderRadius: 20,
                          background: "rgba(16, 185, 129, 0.10)",
                          border: "1px solid rgba(16, 185, 129, 0.22)",
                          color: "#10b981",
                          fontSize: 11,
                          fontWeight: 600,
                          letterSpacing: "0.01em",
                        }}
                      >
                        <span
                          style={{
                            width: 6,
                            height: 6,
                            borderRadius: "50%",
                            background: "#10b981",
                            boxShadow: "0 0 6px rgba(16, 185, 129, 0.6)",
                          }}
                        />
                        Active
                      </span>
                    ) : (
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 5,
                          padding: "3px 9px",
                          borderRadius: 20,
                          background: "rgba(255, 255, 255, 0.05)",
                          border: "1px solid rgba(255, 255, 255, 0.08)",
                          color: "rgba(255, 255, 255, 0.45)",
                          fontSize: 11,
                          fontWeight: 500,
                        }}
                      >
                        âœ“ Completed
                      </span>
                    )}
                  </div>
                </div>

                {/* â”€â”€ Row 2: Frequency & Duration â”€â”€ */}
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 500,
                    color: "rgba(255, 255, 255, 0.75)",
                    paddingLeft: 50,
                  }}
                  className="max-sm:pl-0"
                >
                  {formattedSchedule}
                </div>

                {/* â”€â”€ Row 3: Action Buttons â”€â”€ */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 10,
                    paddingLeft: 50,
                    paddingTop: 4,
                    flexWrap: "wrap",
                  }}
                  className="max-sm:pl-0"
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    {/* Ask Grod Button */}
                    <button
                      type="button"
                      onClick={() =>
                        onAskGrodAboutMed(
                          `Tell me about ${med.name}${med.strength ? ` (${med.strength})` : ""}, including how to take it safely, its common uses, and any precautions.`
                        )
                      }
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 5,
                        padding: "5px 10px",
                        borderRadius: 7,
                        background: "rgba(16, 185, 129, 0.08)",
                        border: "1px solid rgba(16, 185, 129, 0.18)",
                        color: "#10b981",
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: "pointer",
                        transition: "all 150ms ease",
                      }}
                      onMouseEnter={(e) => {
                        (e.currentTarget as HTMLElement).style.background = "rgba(16, 185, 129, 0.14)";
                      }}
                      onMouseLeave={(e) => {
                        (e.currentTarget as HTMLElement).style.background = "rgba(16, 185, 129, 0.08)";
                      }}
                    >
                      <ChatIcon />
                      <span>Ask Grod</span>
                    </button>

                    {/* Expandable Instructions Button */}
                    {med.instructions && (
                      <button
                        type="button"
                        onClick={() => toggleInstructions(med.id)}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 4,
                          padding: "5px 10px",
                          borderRadius: 7,
                          background: isExpanded ? "rgba(255, 255, 255, 0.07)" : "transparent",
                          border: isExpanded ? "1px solid rgba(255, 255, 255, 0.10)" : "1px solid transparent",
                          color: isExpanded ? "#ffffff" : "rgba(255, 255, 255, 0.55)",
                          fontSize: 12,
                          fontWeight: 500,
                          cursor: "pointer",
                          transition: "all 150ms ease",
                        }}
                        onMouseEnter={(e) => {
                          if (!isExpanded) {
                            (e.currentTarget as HTMLElement).style.color = "rgba(255, 255, 255, 0.85)";
                            (e.currentTarget as HTMLElement).style.background = "rgba(255, 255, 255, 0.04)";
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!isExpanded) {
                            (e.currentTarget as HTMLElement).style.color = "rgba(255, 255, 255, 0.55)";
                            (e.currentTarget as HTMLElement).style.background = "transparent";
                          }
                        }}
                      >
                        <span>{isExpanded ? "Hide instructions" : "View instructions"}</span>
                        <ChevronRightIcon rotated={isExpanded} />
                      </button>
                    )}
                  </div>

                  {/* Mark complete / Reactivate Button */}
                  <div>
                    {isActive ? (
                      <button
                        type="button"
                        onClick={() => onToggleStatus(med.id, "completed")}
                        style={{
                          padding: "5px 11px",
                          borderRadius: 7,
                          background: "rgba(255, 255, 255, 0.04)",
                          border: "1px solid rgba(255, 255, 255, 0.09)",
                          color: "rgba(255, 255, 255, 0.65)",
                          fontSize: 12,
                          fontWeight: 500,
                          cursor: "pointer",
                          transition: "all 150ms ease",
                        }}
                        onMouseEnter={(e) => {
                          (e.currentTarget as HTMLElement).style.background = "rgba(16, 185, 129, 0.10)";
                          (e.currentTarget as HTMLElement).style.borderColor = "rgba(16, 185, 129, 0.25)";
                          (e.currentTarget as HTMLElement).style.color = "#10b981";
                        }}
                        onMouseLeave={(e) => {
                          (e.currentTarget as HTMLElement).style.background = "rgba(255, 255, 255, 0.04)";
                          (e.currentTarget as HTMLElement).style.borderColor = "rgba(255, 255, 255, 0.09)";
                          (e.currentTarget as HTMLElement).style.color = "rgba(255, 255, 255, 0.65)";
                        }}
                      >
                        Mark complete
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onToggleStatus(med.id, "active")}
                        style={{
                          padding: "5px 11px",
                          borderRadius: 7,
                          background: "rgba(16, 185, 129, 0.08)",
                          border: "1px solid rgba(16, 185, 129, 0.20)",
                          color: "#10b981",
                          fontSize: 12,
                          fontWeight: 500,
                          cursor: "pointer",
                          transition: "all 150ms ease",
                        }}
                        onMouseEnter={(e) => {
                          (e.currentTarget as HTMLElement).style.background = "rgba(16, 185, 129, 0.15)";
                        }}
                        onMouseLeave={(e) => {
                          (e.currentTarget as HTMLElement).style.background = "rgba(16, 185, 129, 0.08)";
                        }}
                      >
                        Reactivate
                      </button>
                    )}
                  </div>
                </div>

                {/* â”€â”€ Expandable Instruction Content â”€â”€ */}
                {isExpanded && med.instructions && (
                  <div
                    style={{
                      marginLeft: 50,
                      marginTop: 4,
                      padding: "10px 14px",
                      borderRadius: 9,
                      background: "rgba(0, 0, 0, 0.30)",
                      border: "1px solid rgba(255, 255, 255, 0.06)",
                      fontSize: 12,
                      lineHeight: 1.6,
                      color: "rgba(255, 255, 255, 0.70)",
                    }}
                    className="max-sm:ml-0"
                  >
                    <span style={{ fontWeight: 600, color: "rgba(255, 255, 255, 0.9)", marginRight: 6 }}>
                      Instructions:
                    </span>
                    <span>{med.instructions}</span>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
