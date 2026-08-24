"use client";

import React, { useState } from "react";
import { CHECK_IN_ITEMS } from "@/lib/demo";

function FeelIcon({ name, color }: { name: string; color: string }) {
  const props = {
    width: 14, height: 14, viewBox: "0 0 24 24",
    fill: "none", stroke: color, strokeWidth: "2",
    strokeLinecap: "round" as const, strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  if (name === "smile") return (
    <svg {...props}>
      <circle cx="12" cy="12" r="10" />
      <path d="M8 14s1.5 2 4 2 4-2 4-2" />
      <line x1="9" y1="9" x2="9.01" y2="9" />
      <line x1="15" y1="9" x2="15.01" y2="9" />
    </svg>
  );
  if (name === "moon") return (
    <svg {...props}><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" /></svg>
  );
  if (name === "battery") return (
    <svg {...props}>
      <rect width="16" height="10" x="2" y="7" rx="2" ry="2" />
      <line x1="22" x2="22" y1="11" y2="13" />
      <line x1="6" x2="6" y1="11" y2="13" />
    </svg>
  );
  if (name === "wind") return (
    <svg {...props}>
      <path d="M17.7 7.7A2.5 2.5 0 1 1 20 10H2" />
      <path d="M9.6 4.6A2 2 0 1 1 11 8H2" />
      <path d="M12.6 19.4A2 2 0 1 0 14 16H2" />
    </svg>
  );
  return (
    <svg {...props}>
      <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z" />
    </svg>
  );
}

export function DailyCheckIn() {
  const [selected, setSelected] = useState<string | null>("good");

  return (
    <div
      className="w-full rounded-2xl p-5 flex flex-col gap-4"
      style={{
        background: "var(--surface-card)",
        border: "1px solid var(--border-default)",
        boxShadow: "var(--shadow-card)",
      }}
    >
      {/* Section label */}
      <p className="section-label">How are you feeling?</p>

      {/* Feeling pills */}
      <div
        role="radiogroup"
        aria-label="Daily feeling check-in"
        className="flex flex-wrap gap-2"
      >
        {CHECK_IN_ITEMS.map((item) => {
          const isSelected = selected === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => setSelected(item.id)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-[12px] font-medium transition-all duration-150 cursor-pointer select-none active:scale-95"
              style={
                isSelected
                  ? {
                      background: "rgba(20,184,166,0.14)",
                      border: "1px solid rgba(20,184,166,0.35)",
                      color: "var(--clr-teal-400)",
                      transform: "scale(1.02)",
                      boxShadow: "0 0 10px rgba(20,184,166,0.15)",
                    }
                  : {
                      background: "rgba(255,255,255,0.04)",
                      border: "1px solid var(--border-default)",
                      color: "rgba(255,255,255,0.5)",
                    }
              }
              onMouseEnter={(e) => {
                if (!isSelected) {
                  (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.16)";
                  (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.8)";
                }
              }}
              onMouseLeave={(e) => {
                if (!isSelected) {
                  (e.currentTarget as HTMLElement).style.borderColor = "var(--border-default)";
                  (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.5)";
                }
              }}
            >
              <span className="w-3.5 h-3.5 flex items-center justify-center flex-shrink-0">
                <FeelIcon
                  name={item.iconName}
                  color={isSelected ? "var(--clr-teal-400)" : "rgba(255,255,255,0.5)"}
                />
              </span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
