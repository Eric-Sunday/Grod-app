"use client";

import React, { useState } from "react";
import { DEMO_INSIGHT } from "@/lib/demo";

export function GrodInsight() {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className="w-full rounded-2xl p-5 transition-all duration-200"
      style={{
        background: "linear-gradient(135deg, rgba(20,184,166,0.06) 0%, var(--surface-card) 100%)",
        border: "1px solid rgba(20,184,166,0.18)",
        boxShadow: "0 0 24px rgba(20,184,166,0.05), var(--shadow-card)",
      }}
    >
      {/* Label row */}
      <p className="section-label mb-3" style={{ color: "rgba(20,184,166,0.55)" }}>
        Grod Insight
      </p>

      {/* Main row */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 min-w-0">
          {/* Animated pulse dot */}
          <span
            className="w-2 h-2 rounded-full flex-shrink-0 animate-pulse"
            style={{ background: "var(--clr-teal-400)", boxShadow: "0 0 6px rgba(20,184,166,0.6)" }}
            aria-hidden="true"
          />
          <p className="text-[14px] font-medium text-white truncate">
            {DEMO_INSIGHT.text}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="text-[12px] font-semibold transition-colors duration-150 cursor-pointer flex-shrink-0 hover:underline"
          style={{ color: "var(--clr-teal-400)" }}
          onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.color = "var(--clr-teal-500)")}
          onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.color = "var(--clr-teal-400)")}
        >
          {expanded ? "Close" : "Why?"}
        </button>
      </div>

      {/* Expanded context */}
      {expanded && (
        <p
          className="text-[12px] mt-3 pt-3 leading-relaxed animate-fade-in"
          style={{
            color: "rgba(255,255,255,0.45)",
            borderTop: "1px solid rgba(20,184,166,0.12)",
          }}
        >
          {DEMO_INSIGHT.context}
        </p>
      )}
    </div>
  );
}
