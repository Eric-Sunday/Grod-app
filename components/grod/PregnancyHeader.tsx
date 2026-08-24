"use client";

import React from "react";
import type { PregnancyProfile } from "@/types";
import { getWeekInfo } from "@/lib/pregnancy";

/* Circular arc progress component */
function ArcProgress({ percent, week, totalWeeks }: { percent: number; week: number; totalWeeks: number }) {
  const size = 180;
  const strokeWidth = 7;
  const r = (size - strokeWidth * 2) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * r;
  // 270-degree arc (starting from bottom-left, going clockwise)
  const arcLength = circumference * 0.75;
  const arcOffset = circumference - arcLength;
  const fillOffset = arcOffset + arcLength * (1 - percent / 100);

  // Rotation so arc starts at 135deg (bottom-left)
  const startRotation = 135;

  return (
    <div className="relative flex-shrink-0" style={{ width: size, height: size }} aria-hidden="true">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        style={{ transform: `rotate(${startRotation}deg)` }}
      >
        {/* Track */}
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.07)"
          strokeWidth={strokeWidth}
          strokeDasharray={`${arcLength} ${circumference - arcLength}`}
          strokeDashoffset={arcOffset}
          strokeLinecap="round"
        />
        {/* Fill */}
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke="url(#pregnancyArcGrad)"
          strokeWidth={strokeWidth}
          strokeDasharray={`${arcLength} ${circumference - arcLength}`}
          strokeDashoffset={fillOffset}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 800ms cubic-bezier(0.16,1,0.3,1)" }}
        />
        <defs>
          <linearGradient id="pregnancyArcGrad" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={size} y2={size}>
            <stop offset="0%" stopColor="#f43f5e" />
            <stop offset="60%" stopColor="#fb7185" />
            <stop offset="100%" stopColor="#fda4af" />
          </linearGradient>
        </defs>
      </svg>

      {/* Center text */}
      <div
        className="absolute inset-0 flex flex-col items-center justify-center"
        style={{ transform: `rotate(0deg)` }}
      >
        <span className="text-3xl font-bold text-white leading-none">{percent}%</span>
        <span className="text-[11px] font-medium mt-0.5" style={{ color: "rgba(255,255,255,0.38)" }}>
          of journey
        </span>
      </div>

      {/* Week labels positioned at arc ends */}
      <div
        className="absolute text-[10px] font-medium"
        style={{ bottom: 10, left: 8, color: "rgba(255,255,255,0.3)" }}
      >
        Wk 1
      </div>
      <div
        className="absolute text-[10px] font-medium"
        style={{ bottom: 10, right: 8, color: "rgba(255,255,255,0.3)" }}
      >
        Wk 40
      </div>
    </div>
  );
}

export interface PregnancyHeaderProps {
  profile: PregnancyProfile;
  onEditProfile?: () => void;
}

export function PregnancyHeader({ profile, onEditProfile }: PregnancyHeaderProps) {
  const weekInfo = getWeekInfo(profile.gestationalAgeWeeks);
  const babySize = profile.babySize || weekInfo.babySize;
  const babyLength = profile.babyLength || weekInfo.babyLength;

  return (
    <div
      className="w-full rounded-2xl p-6 sm:p-7"
      style={{
        background: "linear-gradient(135deg, #0d1420 0%, #0f1828 50%, #0d1520 100%)",
        border: "1px solid var(--border-default)",
        boxShadow: "var(--shadow-card)",
      }}
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">

        {/* LEFT — Text content */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <p className="section-label">
              Good morning, {profile.userName ?? "Sarah"}
            </p>
            {onEditProfile && (
              <button
                type="button"
                onClick={onEditProfile}
                className="text-[11px] font-medium text-white/40 hover:text-white/80 transition cursor-pointer"
              >
                Edit Due Date
              </button>
            )}
          </div>

          <div className="flex items-end gap-3">
            <h2
              className="font-bold tracking-tight leading-none text-white"
              style={{ fontSize: "clamp(36px, 5vw, 52px)" }}
            >
              {profile.gestationalAgeWeeks}{" "}
              <span className="text-white/60 font-medium text-2xl sm:text-3xl">
                weeks{profile.gestationalAgeDays > 0 ? `, ${profile.gestationalAgeDays}d` : ""}
              </span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 mt-1">
            <span
              className="px-3 py-1 rounded-full text-[12px] font-semibold"
              style={{
                background: "rgba(244,63,94,0.15)",
                border: "1px solid rgba(244,63,94,0.3)",
                color: "var(--clr-rose-400)",
              }}
            >
              Trimester {profile.trimester}
            </span>
            <span className="text-[13px]" style={{ color: "rgba(255,255,255,0.42)" }}>
              {profile.daysRemaining} days to go • Due {profile.estimatedDueDate}
            </span>
          </div>

          {/* Baby size detail */}
          <div className="flex items-center gap-2 mt-2">
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
              style={{ background: "rgba(244,63,94,0.12)", border: "1px solid rgba(244,63,94,0.2)" }}
              aria-hidden="true"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: "var(--clr-rose-400)" }}>
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
            </div>
            <p className="text-[13px]" style={{ color: "rgba(255,255,255,0.45)" }}>
              Baby size: <span className="text-white font-semibold">{babySize}</span>
              <span className="ml-1" style={{ color: "rgba(255,255,255,0.35)" }}>({babyLength})</span>
            </p>
          </div>
        </div>

        {/* RIGHT — Arc progress */}
        <div className="flex justify-center sm:justify-end">
          <ArcProgress
            percent={profile.progressPercent}
            week={profile.gestationalAgeWeeks}
            totalWeeks={40}
          />
        </div>
      </div>
    </div>
  );
}