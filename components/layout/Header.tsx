"use client";

import React from "react";
import Link from "next/link";
import { ModeSelector } from "../grod/ModeSelector";
import type { AppMode } from "@/types";

export interface HeaderProps {
  activeMode?: AppMode;
  onModeChange?: (mode: AppMode) => void;
}

export function Header({ activeMode = "general", onModeChange }: HeaderProps) {
  return (
    <header
      className="w-full sticky top-0 z-40 border-b"
      style={{
        borderColor: "var(--border-subtle)",
        background: "rgba(8, 11, 16, 0.85)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
      }}
    >
      <div
        className="content-container flex items-center justify-between"
        style={{ height: 64 }}
      >
        {/* LEFT: Grod brand */}
        <Link
          href="/"
          aria-label="Grod — Home"
          className="flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--clr-teal-500)] rounded-lg"
        >
          {/* Logo mark */}
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{
              background: "linear-gradient(135deg, var(--clr-teal-500) 0%, var(--clr-accent-500) 100%)",
              boxShadow: "0 0 12px rgba(20,184,166,0.4)",
            }}
            aria-hidden="true"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="4" fill="white" opacity="0.9" />
              <circle cx="12" cy="12" r="9" stroke="white" strokeWidth="1.5" opacity="0.4" />
            </svg>
          </div>
          <span className="text-white font-bold text-[17px] tracking-tight">Grod</span>
        </Link>

        {/* CENTER: Mode selector */}
        {onModeChange && (
          <div className="absolute left-1/2 -translate-x-1/2">
            <ModeSelector activeMode={activeMode} onModeChange={onModeChange} />
          </div>
        )}

        {/* RIGHT: Status + avatar */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-1.5">
            <span
              className="w-1.5 h-1.5 rounded-full bg-[var(--clr-teal-400)] animate-status-pulse"
              aria-hidden="true"
            />
            <span className="text-[12px] font-medium text-white/38">AI Health Companion</span>
          </div>
          <button
            type="button"
            aria-label="Profile"
            className="w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer"
            style={{
              background: "var(--surface-card)",
              border: "1px solid var(--border-default)",
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="text-white/50">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}
