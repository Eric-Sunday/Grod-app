"use client";

import React from "react";
import type { AppMode } from "@/types";

export interface ModeSelectorProps {
  activeMode: AppMode;
  onModeChange: (mode: AppMode) => void;
  className?: string;
}

export function ModeSelector({
  activeMode,
  onModeChange,
  className = "",
}: ModeSelectorProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Application mode selector"
      className={["w-full max-w-xl grid grid-cols-1 sm:grid-cols-2 gap-3.5", className]
        .filter(Boolean)
        .join(" ")}
    >
      <button
        type="button"
        role="radio"
        id="mode-selector-general"
        aria-checked={activeMode === "general"}
        aria-label="General Mode: Ask Grod about your health"
        onClick={() => onModeChange("general")}
        className={[
          "group relative flex items-start gap-4 p-4 sm:p-5 rounded-[var(--radius-xl)] text-left cursor-pointer select-none",
          "transition-all duration-[var(--dur-base)] ease-[var(--ease-smooth)]",
          "focus-visible:outline-2 focus-visible:outline-[var(--clr-brand-500)] focus-visible:outline-offset-2",
          activeMode === "general"
            ? "bg-gradient-to-br from-[var(--clr-brand-500)] to-[var(--clr-brand-700)] text-white shadow-[var(--shadow-brand)] border border-transparent -translate-y-0.5"
            : "bg-[var(--surface-card)] text-[var(--text-primary)] border border-[var(--border-default)] hover:border-[var(--border-brand)] hover:bg-[var(--surface-subtle)] shadow-[var(--shadow-xs)]",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <div
          className={[
            "flex items-center justify-center w-11 h-11 rounded-[var(--radius-lg)] flex-shrink-0 transition-colors",
            activeMode === "general"
              ? "bg-white/20 text-white"
              : "bg-[var(--clr-brand-50)] text-[var(--clr-brand-600)] dark:bg-[var(--clr-brand-950)] dark:text-[var(--clr-brand-300)]",
          ].join(" ")}
          aria-hidden="true"
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            <circle cx="8" cy="10" r="0.75" fill="currentColor" />
            <circle cx="12" cy="10" r="0.75" fill="currentColor" />
            <circle cx="16" cy="10" r="0.75" fill="currentColor" />
          </svg>
        </div>

        <div className="flex-1 min-w-0 pr-4">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-base font-semibold tracking-tight leading-snug">
              General Mode
            </span>
            {activeMode === "general" && (
              <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-full bg-white/25 text-white">
                Active
              </span>
            )}
          </div>
          <p
            className={[
              "text-xs leading-relaxed transition-colors",
              activeMode === "general"
                ? "text-white/80"
                : "text-[var(--text-secondary)]",
            ].join(" ")}
          >
            Ask Grod about your health.
          </p>
        </div>

        {activeMode === "general" && (
          <div
            className="absolute top-3.5 right-3.5 w-2 h-2 rounded-full bg-white animate-pulse"
            aria-hidden="true"
          />
        )}
      </button>

      <button
        type="button"
        role="radio"
        id="mode-selector-daily-track"
        aria-checked={activeMode === "dailyTrack"}
        aria-label="Daily Track Mode: Stay on top of your daily care"
        onClick={() => onModeChange("dailyTrack")}
        className={[
          "group relative flex items-start gap-4 p-4 sm:p-5 rounded-[var(--radius-xl)] text-left cursor-pointer select-none",
          "transition-all duration-[var(--dur-base)] ease-[var(--ease-smooth)]",
          "focus-visible:outline-2 focus-visible:outline-[var(--clr-care-500)] focus-visible:outline-offset-2",
          activeMode === "dailyTrack"
            ? "bg-gradient-to-br from-[var(--clr-care-500)] to-[#be4318] text-white shadow-[var(--shadow-care)] border border-transparent -translate-y-0.5"
            : "bg-[var(--surface-card)] text-[var(--text-primary)] border border-[var(--border-default)] hover:border-[var(--clr-care-300)] hover:bg-[var(--surface-subtle)] shadow-[var(--shadow-xs)]",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <div
          className={[
            "flex items-center justify-center w-11 h-11 rounded-[var(--radius-lg)] flex-shrink-0 transition-colors",
            activeMode === "dailyTrack"
              ? "bg-white/20 text-white"
              : "bg-[var(--clr-care-100)] text-[var(--clr-care-600)] dark:bg-[rgba(231,115,63,0.15)] dark:text-[var(--clr-care-300)]",
          ].join(" ")}
          aria-hidden="true"
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M19 4H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
            <path d="m9 16 2 2 4-4" />
          </svg>
        </div>

        <div className="flex-1 min-w-0 pr-4">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-base font-semibold tracking-tight leading-snug">
              Daily Track
            </span>
            {activeMode === "dailyTrack" && (
              <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-full bg-white/25 text-white">
                Active
              </span>
            )}
          </div>
          <p
            className={[
              "text-xs leading-relaxed transition-colors",
              activeMode === "dailyTrack"
                ? "text-white/80"
                : "text-[var(--text-secondary)]",
            ].join(" ")}
          >
            Stay on top of your daily care.
          </p>
        </div>

        {activeMode === "dailyTrack" && (
          <div
            className="absolute top-3.5 right-3.5 w-2 h-2 rounded-full bg-white animate-pulse"
            aria-hidden="true"
          />
        )}
      </button>
    </div>
  );
}