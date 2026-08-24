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
      aria-label="Experience mode"
      className={[
        "flex items-center rounded-full p-1 gap-0.5",
        "bg-white/5 border border-white/8",
        "shadow-[0_1px_3px_rgba(0,0,0,0.4)]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* General */}
      <button
        type="button"
        role="radio"
        id="mode-general"
        aria-checked={activeMode === "general"}
        onClick={() => onModeChange("general")}
        className={[
          "relative px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 cursor-pointer select-none",
          activeMode === "general"
            ? "bg-[var(--clr-teal-500)] text-white shadow-[0_0_12px_rgba(20,184,166,0.35)]"
            : "text-white/45 hover:text-white/80",
        ].join(" ")}
      >
        General
      </button>

      {/* Pregnancy */}
      <button
        type="button"
        role="radio"
        id="mode-pregnancy"
        aria-checked={activeMode === "pregnancyTrack"}
        onClick={() => onModeChange("pregnancyTrack")}
        className={[
          "relative px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 cursor-pointer select-none",
          activeMode === "pregnancyTrack"
            ? "bg-[var(--clr-rose-500)] text-white shadow-[0_0_12px_rgba(244,63,94,0.35)]"
            : "text-white/45 hover:text-white/80",
        ].join(" ")}
      >
        Pregnancy
      </button>
    </div>
  );
}
