import React from "react";
import { DEMO_ANTENATAL } from "@/lib/demo";

export function AntenatalCard() {
  const apt = DEMO_ANTENATAL;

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
      <p className="section-label">Antenatal</p>

      {/* Appointment row */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          {/* Icon */}
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{
              background: "rgba(20,184,166,0.10)",
              border: "1px solid rgba(20,184,166,0.20)",
            }}
            aria-hidden="true"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="var(--clr-teal-400)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
          </div>

          {/* Details */}
          <div className="min-w-0">
            <p className="text-[12px] mb-0.5" style={{ color: "rgba(255,255,255,0.38)" }}>
              {apt.timeframe} &middot; {apt.time}
            </p>
            <p className="text-[14px] font-semibold text-white truncate">
              {apt.title}
            </p>
            <p className="text-[12px] truncate" style={{ color: "rgba(255,255,255,0.45)" }}>
              {apt.provider}
            </p>
          </div>
        </div>

        {/* CTA */}
        <button
          type="button"
          aria-label="View antenatal appointment"
          className="flex-shrink-0 px-4 py-1.5 rounded-full text-[12px] font-semibold transition-all duration-150 cursor-pointer active:scale-95"
          style={{
            background: "rgba(20,184,166,0.10)",
            border: "1px solid rgba(20,184,166,0.25)",
            color: "var(--clr-teal-400)",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.background = "rgba(20,184,166,0.18)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.background = "rgba(20,184,166,0.10)";
          }}
        >
          View
        </button>
      </div>
    </div>
  );
}
