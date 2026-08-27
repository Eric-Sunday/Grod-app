"use client";

import React, { useState } from "react";
import type { WeekInfo } from "@/types";
import { getWeekInfo } from "@/lib/pregnancy";

export interface PregnancyWeekCardProps {
  currentWeek: number;
}

export function PregnancyWeekCard({ currentWeek }: PregnancyWeekCardProps) {
  const info: WeekInfo = getWeekInfo(currentWeek);
  const [activeTab, setActiveTab] = useState<"overview" | "changes" | "tips" | "warning">("overview");

  return (
    <div
      className="w-full max-w-full rounded-2xl p-4 sm:p-5 flex flex-col gap-4"
      style={{
        background: "linear-gradient(135deg, rgba(244,63,94,0.06) 0%, var(--surface-card) 100%)",
        border: "1px solid rgba(244,63,94,0.2)",
        boxShadow: "var(--shadow-card)",
      }}
    >
      {/* Top row: Section label & baby comparison */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2">
          <span
            className="w-2 h-2 rounded-full"
            style={{ background: "var(--clr-rose-500)", boxShadow: "0 0 6px rgba(244,63,94,0.6)" }}
            aria-hidden="true"
          />
          <p className="section-label" style={{ color: "var(--clr-rose-400)" }}>
            This Week · Week {info.week}
          </p>
        </div>
        <span
          className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold"
          style={{
            background: "rgba(244,63,94,0.12)",
            border: "1px solid rgba(244,63,94,0.25)",
            color: "var(--clr-rose-300)",
          }}
        >
          Size: {info.babySize} ({info.babyLength})
        </span>
      </div>

      {/* Heading */}
      <div>
        <h3 className="text-sm sm:text-base font-bold text-white tracking-tight">{info.title}</h3>
        <p className="text-xs text-white/70 mt-1 leading-relaxed">{info.overview}</p>
      </div>

      {/* Tabs (Horizontal scrollable on narrow mobile) */}
      <div className="flex items-center gap-1.5 border-b pb-2 overflow-x-auto no-scrollbar max-w-full" style={{ borderColor: "var(--border-subtle)" }}>
        {[
          { id: "overview", label: "Overview" },
          { id: "changes", label: "Common Changes" },
          { id: "tips", label: "Wellness Tips" },
          { id: "warning", label: "When to Call Doctor" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer flex-shrink-0 whitespace-nowrap ${
              activeTab === tab.id
                ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                : "text-white/40 hover:text-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="text-xs text-white/80 min-h-[50px]">
        {activeTab === "overview" && (
          <div className="flex flex-col gap-1.5 animate-fade-in">
            <p className="text-white/60">
              Your baby is developing rapidly at approximately <strong className="text-white">{info.babyLength}</strong> in length. Continue keeping up with prenatal hydration, balanced meals, and regular rest.
            </p>
          </div>
        )}

        {activeTab === "changes" && (
          <ul className="list-disc list-inside space-y-1 animate-fade-in text-white/70">
            {info.commonChanges.map((change, i) => (
              <li key={i}>{change}</li>
            ))}
          </ul>
        )}

        {activeTab === "tips" && (
          <ul className="list-disc list-inside space-y-1 animate-fade-in text-white/70">
            {info.generalTips.map((tip, i) => (
              <li key={i}>{tip}</li>
            ))}
          </ul>
        )}

        {activeTab === "warning" && (
          <div className="flex flex-col gap-1 animate-fade-in p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-200">
            <p className="font-semibold text-rose-300 mb-0.5">Promptly contact your healthcare provider if you notice:</p>
            <ul className="list-disc list-inside space-y-0.5 text-xs">
              {info.warningSigns.map((sign, i) => (
                <li key={i}>{sign}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
