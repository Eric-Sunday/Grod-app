import React from "react";
import type { GrodOrbState } from "@/types";

export interface GrodOrbProps {
  state?: GrodOrbState;
  size?: number;
  interactive?: boolean;
  onStateChange?: (state: GrodOrbState) => void;
  className?: string;
  showBadge?: boolean;
}

const STATE_CONFIG: Record<
  GrodOrbState,
  {
    label: string;
    ariaDescription: string;
    statusBadge: string;
    badgeStyle: React.CSSProperties;
    coreGradient: string;
    haloColor: string;
    animationClass: string;
    ringColor: string;
  }
> = {
  ready: {
    label: "Ready",
    ariaDescription: "Grod is ready to assist you",
    statusBadge: "Ready to help",
    badgeStyle: {
      background: "rgba(20,184,166,0.12)",
      border: "1px solid rgba(20,184,166,0.3)",
      color: "var(--clr-teal-400)",
    },
    coreGradient:
      "linear-gradient(145deg, #3db49c 0%, #1a8f7b 35%, #0f5c4f 70%, #7445df 100%)",
    haloColor: "rgba(26, 143, 123, 0.22)",
    animationClass: "animate-[orb-ambient-float_6s_ease-in-out_infinite]",
    ringColor: "rgba(20,184,166,0.12)",
  },
  listening: {
    label: "Listening",
    ariaDescription: "Grod is listening to your input",
    statusBadge: "Listening...",
    badgeStyle: {
      background: "rgba(139,92,246,0.12)",
      border: "1px solid rgba(139,92,246,0.3)",
      color: "var(--clr-accent-400)",
    },
    coreGradient:
      "linear-gradient(145deg, #a48df3 0%, #8865ec 40%, #1a8f7b 80%, #137363 100%)",
    haloColor: "rgba(136, 101, 236, 0.35)",
    animationClass: "animate-[orb-pulse-listening_2.2s_ease-in-out_infinite]",
    ringColor: "rgba(139,92,246,0.15)",
  },
  thinking: {
    label: "Thinking",
    ariaDescription: "Grod is processing your health request",
    statusBadge: "Understanding...",
    badgeStyle: {
      background: "rgba(245,158,11,0.12)",
      border: "1px solid rgba(245,158,11,0.3)",
      color: "#fbbf24",
    },
    coreGradient:
      "linear-gradient(145deg, #f7ba96 0%, #e7733f 35%, #1a8f7b 75%, #8865ec 100%)",
    haloColor: "rgba(231, 115, 63, 0.32)",
    animationClass: "animate-[orb-thinking-spin_8s_linear_infinite]",
    ringColor: "rgba(245,158,11,0.12)",
  },
  responding: {
    label: "Responding",
    ariaDescription: "Grod is sharing health guidance",
    statusBadge: "Responding",
    badgeStyle: {
      background: "rgba(16,185,129,0.12)",
      border: "1px solid rgba(16,185,129,0.3)",
      color: "var(--clr-brand-400)",
    },
    coreGradient:
      "linear-gradient(145deg, #6eccb8 0%, #1a8f7b 45%, #059669 80%, #8865ec 100%)",
    haloColor: "rgba(5, 150, 105, 0.30)",
    animationClass: "animate-[orb-responding-wave_3s_ease-in-out_infinite]",
    ringColor: "rgba(16,185,129,0.12)",
  },
};

export function GrodOrb({
  state = "ready",
  size = 160,
  showBadge = false,
  className = "",
}: GrodOrbProps) {
  const config = STATE_CONFIG[state];
  const s = size;

  return (
    <div
      role="img"
      aria-label={`Grod AI Orb: ${config.ariaDescription}`}
      className={["relative inline-flex flex-col items-center justify-center select-none", className]
        .filter(Boolean)
        .join(" ")}
    >
      {/* Outer decorative rings */}
      <div
        className="relative flex items-center justify-center"
        style={{ width: s * 1.5, height: s * 1.5 }}
      >
        {/* Ring 1 - slow rotate */}
        <div
          aria-hidden="true"
          className="absolute rounded-full pointer-events-none"
          style={{
            width: s * 1.38,
            height: s * 1.38,
            border: `1px solid ${config.ringColor}`,
            animation: "ring-spin 20s linear infinite",
          }}
        />

        {/* Ring 2 - counter rotate, dashed */}
        <div
          aria-hidden="true"
          className="absolute rounded-full pointer-events-none"
          style={{
            width: s * 1.2,
            height: s * 1.2,
            border: `1px dashed ${config.ringColor}`,
            opacity: 0.6,
            animation: "ring-counter 14s linear infinite",
          }}
        />

        {/* Halo glow */}
        <div
          aria-hidden="true"
          className="absolute rounded-full pointer-events-none transition-all duration-700 animate-[orb-breathe-glow_5s_ease-in-out_infinite]"
          style={{
            width: s * 1.05,
            height: s * 1.05,
            background: `radial-gradient(circle at 45% 40%, ${config.haloColor} 0%, rgba(136,101,236,0.06) 55%, transparent 75%)`,
            filter: "blur(20px)",
          }}
        />

        {/* Inner ambient glow */}
        <div
          aria-hidden="true"
          className="absolute rounded-full pointer-events-none transition-all duration-500"
          style={{
            width: s * 0.8,
            height: s * 0.8,
            background: `radial-gradient(circle at 40% 35%, rgba(255,255,255,0.35) 0%, ${config.haloColor} 55%, transparent 75%)`,
            filter: "blur(7px)",
          }}
        />

        {/* Core orb */}
        <div
          aria-hidden="true"
          className={`relative rounded-full transition-all duration-700 ${config.animationClass}`}
          style={{
            width: s * 0.62,
            height: s * 0.62,
            background: config.coreGradient,
            boxShadow: `
              inset 0 3px 12px rgba(255,255,255,0.45),
              inset 0 -6px 16px rgba(0,0,0,0.35),
              0 12px 36px rgba(26,143,123,0.4),
              0 2px 10px rgba(136,101,236,0.28)
            `,
          }}
        >
          {/* Specular highlight top */}
          <div
            className="absolute rounded-full bg-white/60 blur-[2.5px] pointer-events-none"
            style={{
              width: s * 0.22,
              height: s * 0.14,
              top: s * 0.08,
              left: s * 0.12,
              transform: "rotate(-25deg)",
            }}
          />
          {/* Specular bottom */}
          <div
            className="absolute rounded-full bg-white/15 blur-[4px] pointer-events-none"
            style={{
              width: s * 0.3,
              height: s * 0.18,
              bottom: s * 0.06,
              right: s * 0.1,
            }}
          />
        </div>

        {/* Status dot */}
        <div
          aria-hidden="true"
          className="absolute z-10 flex items-center justify-center"
          style={{ bottom: s * 0.28, right: s * 0.27 }}
        >
          <span className="relative flex h-3 w-3">
            <span
              className={`absolute inline-flex h-full w-full rounded-full opacity-75 animate-[dot-ping-soft_2s_infinite] ${
                state === "listening"
                  ? "bg-[var(--clr-accent-400)]"
                  : state === "thinking"
                  ? "bg-amber-400"
                  : state === "responding"
                  ? "bg-emerald-400"
                  : "bg-[var(--clr-teal-400)]"
              }`}
            />
            <span
              className={`relative inline-flex rounded-full h-3 w-3 border-[1.5px] border-white shadow-sm ${
                state === "listening"
                  ? "bg-[var(--clr-accent-500)]"
                  : state === "thinking"
                  ? "bg-[var(--clr-warning)]"
                  : state === "responding"
                  ? "bg-[var(--clr-success)]"
                  : "bg-[var(--clr-teal-500)]"
              }`}
            />
          </span>
        </div>
      </div>

      {showBadge && (
        <div className="mt-1 flex items-center gap-1.5" aria-live="polite">
          <span
            className="text-[11px] font-semibold tracking-wider uppercase px-3 py-1 rounded-full transition-all duration-300"
            style={config.badgeStyle}
          >
            {config.statusBadge}
          </span>
        </div>
      )}
    </div>
  );
}
