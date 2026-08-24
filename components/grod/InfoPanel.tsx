"use client";

import React from "react";
import type { MedicationRecord } from "@/types";

// â”€â”€â”€ Icon helpers â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function LightbulbIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 18h6" />
      <path d="M10 22h4" />
      <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14" />
    </svg>
  );
}

function BellIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );
}

function ActivityIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
    </svg>
  );
}

function PlusCircleIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="16" />
      <line x1="8" y1="12" x2="16" y2="12" />
    </svg>
  );
}

function ExternalLinkIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  );
}

const TIPS = [
  "Stay hydrated! Drinking enough water helps your medication work better and keeps your body healthy.",
  "Take medications at the same time each day to build a consistent routine and improve effectiveness.",
  "Never stop taking a prescribed medication without consulting your doctor first.",
  "Keep a note of any side effects and share them at your next medical appointment.",
];

// â”€â”€â”€ Daily Tip Card â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export function DailyTipCard() {
  const [tipIndex, setTipIndex] = React.useState(0);

  return (
    <div
      style={{
        background: "rgba(16,185,129,0.05)",
        border: "1px solid rgba(16,185,129,0.15)",
        borderRadius: 16,
        padding: "20px 20px 18px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ color: "#10b981", display: "flex" }}><LightbulbIcon /></span>
          <span style={{ fontSize: 13, fontWeight: 700, color: "#fff" }}>Daily Tip</span>
        </div>
        <div style={{ display: "flex", gap: 4 }}>
          {TIPS.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Tip ${i + 1}`}
              onClick={() => setTipIndex(i)}
              style={{
                width: i === tipIndex ? 16 : 5,
                height: 5,
                borderRadius: 9999,
                background: i === tipIndex ? "#10b981" : "rgba(255,255,255,0.18)",
                border: "none",
                cursor: "pointer",
                transition: "all 200ms ease",
                padding: 0,
              }}
            />
          ))}
        </div>
      </div>
      <p style={{ fontSize: 13, color: "rgba(255,255,255,0.65)", lineHeight: 1.6 }}>
        {TIPS[tipIndex]}
      </p>
    </div>
  );
}

// â”€â”€â”€ Today's Reminders Card â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export function RemindersCard({
  medications,
  onAddMedication,
}: {
  medications: MedicationRecord[];
  onAddMedication: () => void;
}) {
  const activeMeds = medications.filter((m) => m.status === "active" && m.scheduledTimes && m.scheduledTimes.length > 0);

  return (
    <div
      style={{
        background: "var(--surface-card)",
        border: "1px solid var(--border-default)",
        borderRadius: 16,
        padding: "20px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
        <span style={{ color: "rgba(255,255,255,0.45)", display: "flex" }}><BellIcon /></span>
        <span style={{ fontSize: 13, fontWeight: 700, color: "#fff" }}>Today&apos;s Reminders</span>
      </div>

      {activeMeds.length === 0 ? (
        <div style={{ textAlign: "center", paddingTop: 8, paddingBottom: 8 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: "50%",
              background: "rgba(255,255,255,0.04)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 12px",
            }}
          >
            <BellIcon />
          </div>
          <p style={{ fontSize: 13, fontWeight: 600, color: "rgba(255,255,255,0.50)", marginBottom: 4 }}>
            No reminders for today
          </p>
          <p style={{ fontSize: 12, color: "rgba(255,255,255,0.28)", marginBottom: 14 }}>
            Add medications to get reminders
          </p>
          <button
            type="button"
            onClick={onAddMedication}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "8px 14px",
              borderRadius: 9,
              background: "rgba(16,185,129,0.10)",
              border: "1px solid rgba(16,185,129,0.25)",
              color: "#10b981",
              fontSize: 12,
              fontWeight: 600,
              cursor: "pointer",
              transition: "all 150ms ease",
            }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(16,185,129,0.18)"; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(16,185,129,0.10)"; }}
          >
            <PlusCircleIcon />
            Add Medication
          </button>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {activeMeds.slice(0, 3).map((med) => (
            <div
              key={med.id}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "10px 12px",
                borderRadius: 10,
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.05)",
              }}
            >
              <div>
                <p style={{ fontSize: 13, fontWeight: 600, color: "#fff", marginBottom: 2 }}>{med.name}</p>
                <p style={{ fontSize: 11, color: "rgba(255,255,255,0.38)" }}>{med.scheduledTimes?.join(" â€¢ ")}</p>
              </div>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  padding: "3px 8px",
                  borderRadius: 6,
                  background: "rgba(251,191,36,0.12)",
                  color: "#fbbf24",
                }}
              >
                Pending
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// â”€â”€â”€ Health Summary Card â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export function HealthSummaryCard({
  medications,
  onViewProfile,
}: {
  medications: MedicationRecord[];
  onViewProfile: () => void;
}) {
  const active = medications.filter((m) => m.status === "active").length;
  const totalDoses = medications
    .filter((m) => m.status === "active")
    .reduce((sum, m) => sum + (m.scheduledTimes?.length ?? 0), 0);

  const rows = [
    { label: "Active Medications", value: String(active) },
    { label: "Today's Doses", value: `0 / ${totalDoses}` },
    { label: "Next Dose", value: "Not scheduled" },
  ];

  return (
    <div
      style={{
        background: "var(--surface-card)",
        border: "1px solid var(--border-default)",
        borderRadius: 16,
        padding: "20px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
        <span style={{ color: "rgba(255,255,255,0.45)", display: "flex" }}><ActivityIcon /></span>
        <span style={{ fontSize: 13, fontWeight: 700, color: "#fff" }}>Health Summary</span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
        {rows.map((row, i) => (
          <div
            key={row.label}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "11px 0",
              borderBottom: i < rows.length - 1 ? "1px solid rgba(255,255,255,0.05)" : "none",
            }}
          >
            <span style={{ fontSize: 13, color: "rgba(255,255,255,0.48)" }}>{row.label}</span>
            <span style={{ fontSize: 13, fontWeight: 700, color: "#fff" }}>{row.value}</span>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={onViewProfile}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          width: "100%",
          marginTop: 14,
          padding: "9px 14px",
          borderRadius: 9,
          background: "rgba(255,255,255,0.04)",
          border: "1px solid rgba(255,255,255,0.08)",
          color: "rgba(255,255,255,0.55)",
          fontSize: 12,
          fontWeight: 600,
          cursor: "pointer",
          transition: "all 150ms ease",
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.08)";
          (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.85)";
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.04)";
          (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.55)";
        }}
      >
        <ExternalLinkIcon />
        View Full Profile
      </button>
    </div>
  );
}