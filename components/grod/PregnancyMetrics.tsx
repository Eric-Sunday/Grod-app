import React from "react";
import { DEMO_METRICS } from "@/lib/demo";

const METRIC_CONFIG = {
  hydration: {
    bg: "rgba(20,184,166,0.10)",
    border: "rgba(20,184,166,0.20)",
    iconColor: "var(--clr-teal-400)",
    barColor: "#14b8a6",
    barGlow: "rgba(20,184,166,0.3)",
  },
  nutrition: {
    bg: "rgba(34,197,94,0.10)",
    border: "rgba(34,197,94,0.20)",
    iconColor: "#4ade80",
    barColor: "#22c55e",
    barGlow: "rgba(34,197,94,0.3)",
  },
  movement: {
    bg: "rgba(245,158,11,0.10)",
    border: "rgba(245,158,11,0.20)",
    iconColor: "#fbbf24",
    barColor: "#f59e0b",
    barGlow: "rgba(245,158,11,0.3)",
  },
  rest: {
    bg: "rgba(139,92,246,0.10)",
    border: "rgba(139,92,246,0.20)",
    iconColor: "#a78bfa",
    barColor: "#8b5cf6",
    barGlow: "rgba(139,92,246,0.3)",
  },
} as const;

function MetricIcon({ id, color }: { id: string; color: string }) {
  const props = {
    width: 14, height: 14, viewBox: "0 0 24 24",
    fill: "none", stroke: color, strokeWidth: "2.5",
    strokeLinecap: "round" as const, strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  if (id === "hydration") return (
    <svg {...props}><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" /></svg>
  );
  if (id === "nutrition") return (
    <svg {...props}>
      <path d="M18 8h1a4 4 0 0 1 0 8h-1" />
      <path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z" />
      <line x1="6" y1="1" x2="6" y2="4" />
      <line x1="10" y1="1" x2="10" y2="4" />
      <line x1="14" y1="1" x2="14" y2="4" />
    </svg>
  );
  if (id === "movement") return (
    <svg {...props}><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" /></svg>
  );
  return (
    <svg {...props}><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" /></svg>
  );
}

export function PregnancyMetrics() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full">
      {DEMO_METRICS.map((m) => {
        const cfg = METRIC_CONFIG[m.id];
        const displayValue =
          m.id === "hydration" || m.id === "nutrition"
            ? `${m.value}/${m.target}`
            : m.value;

        return (
          <div
            key={m.id}
            className="flex flex-col justify-between p-5 rounded-2xl transition-all duration-200"
            style={{
              background: `linear-gradient(145deg, var(--surface-card) 0%, ${cfg.bg} 100%)`,
              border: `1px solid var(--border-default)`,
              boxShadow: "var(--shadow-card)",
              minHeight: 120,
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.borderColor = cfg.border;
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.borderColor = "var(--border-default)";
            }}
          >
            {/* Top: icon circle + label */}
            <div className="flex items-center gap-2">
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ background: cfg.bg, border: `1px solid ${cfg.border}` }}
                aria-hidden="true"
              >
                <MetricIcon id={m.id} color={cfg.iconColor} />
              </div>
              <span className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: "rgba(255,255,255,0.4)" }}>
                {m.label}
              </span>
            </div>

            {/* Middle: value + unit */}
            <div className="my-2">
              <div className="flex items-baseline gap-1.5">
                <span className="text-[28px] font-bold tracking-tight text-white leading-none">
                  {displayValue}
                </span>
              </div>
              {m.unit && (
                <p className="text-[11px] mt-0.5" style={{ color: "rgba(255,255,255,0.3)" }}>
                  {m.unit}
                </p>
              )}
            </div>

            {/* Bottom: progress bar */}
            <div className="w-full h-1 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.07)" }}>
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${m.progress}%`,
                  background: cfg.barColor,
                  boxShadow: `0 0 6px ${cfg.barGlow}`,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
