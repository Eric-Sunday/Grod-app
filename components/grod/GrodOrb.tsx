import React from "react";
import type { GrodOrbState } from "@/types";

export interface GrodOrbProps {
  state?: GrodOrbState;
  size?: number;
  interactive?: boolean;
  onStateChange?: (state: GrodOrbState) => void;
  className?: string;
}

const STATE_CONFIG: Record<
  GrodOrbState,
  {
    label: string;
    ariaDescription: string;
    statusBadge: string;
    badgeColor: string;
    coreGradient: string;
    haloColor: string;
    animationClass: string;
  }
> = {
  ready: {
    label: "Ready",
    ariaDescription: "Grod is ready to assist you",
    statusBadge: "Ready to help",
    badgeColor: "bg-[var(--clr-brand-50)] text-[var(--clr-brand-700)] border-[var(--clr-brand-200)]",
    coreGradient:
      "linear-gradient(145deg, #3db49c 0%, #1a8f7b 35%, #0f5c4f 70%, #7445df 100%)",
    haloColor: "rgba(26, 143, 123, 0.22)",
    animationClass: "animate-[orb-ambient-float_6s_ease-in-out_infinite]",
  },
  listening: {
    label: "Listening",
    ariaDescription: "Grod is listening to your input",
    statusBadge: "Listening...",
    badgeColor: "bg-[var(--clr-accent-50)] text-[var(--clr-accent-700)] border-[var(--clr-accent-200)]",
    coreGradient:
      "linear-gradient(145deg, #a48df3 0%, #8865ec 40%, #1a8f7b 80%, #137363 100%)",
    haloColor: "rgba(136, 101, 236, 0.35)",
    animationClass: "animate-[orb-pulse-listening_2.2s_ease-in-out_infinite]",
  },
  thinking: {
    label: "Thinking",
    ariaDescription: "Grod is processing your health request",
    statusBadge: "Understanding...",
    badgeColor: "bg-[var(--clr-warning-bg)] text-[var(--clr-warning-fg)] border-amber-200",
    coreGradient:
      "linear-gradient(145deg, #f7ba96 0%, #e7733f 35%, #1a8f7b 75%, #8865ec 100%)",
    haloColor: "rgba(231, 115, 63, 0.32)",
    animationClass: "animate-[orb-thinking-spin_8s_linear_infinite]",
  },
  responding: {
    label: "Responding",
    ariaDescription: "Grod is sharing health guidance",
    statusBadge: "Responding",
    badgeColor: "bg-[var(--clr-success-bg)] text-[var(--clr-success-fg)] border-emerald-200",
    coreGradient:
      "linear-gradient(145deg, #6eccb8 0%, #1a8f7b 45%, #059669 80%, #8865ec 100%)",
    haloColor: "rgba(5, 150, 105, 0.30)",
    animationClass: "animate-[orb-responding-wave_3s_ease-in-out_infinite]",
  },
};

export function GrodOrb({
  state = "ready",
  size = 200,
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
      <div
        className="relative flex items-center justify-center"
        style={{ width: s, height: s }}
      >
        <div
          aria-hidden="true"
          className="absolute rounded-full pointer-events-none transition-all duration-700 ease-[var(--ease-smooth)] animate-[orb-breathe-glow_5s_ease-in-out_infinite]"
          style={{
            width: s * 1.1,
            height: s * 1.1,
            background: `radial-gradient(circle at 45% 40%, ${config.haloColor} 0%, rgba(136, 101, 236, 0.08) 50%, transparent 72%)`,
            filter: "blur(24px)",
          }}
        />

        <div
          aria-hidden="true"
          className="absolute rounded-full pointer-events-none transition-all duration-500"
          style={{
            width: s * 0.82,
            height: s * 0.82,
            background: `radial-gradient(circle at 40% 35%, rgba(255,255,255,0.4) 0%, ${config.haloColor} 55%, transparent 75%)`,
            filter: "blur(8px)",
          }}
        />

        <div
          aria-hidden="true"
          className={`relative rounded-full transition-all duration-700 ease-[var(--ease-smooth)] ${config.animationClass}`}
          style={{
            width: s * 0.62,
            height: s * 0.62,
            background: config.coreGradient,
            boxShadow: `
              inset 0 3px 12px rgba(255, 255, 255, 0.45),
              inset 0 -6px 16px rgba(0, 0, 0, 0.35),
              0 12px 36px rgba(26, 143, 123, 0.38),
              0 2px 10px rgba(136, 101, 236, 0.25)
            `,
          }}
        >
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

          <div
            className="absolute rounded-full bg-white/20 blur-[4px] pointer-events-none"
            style={{
              width: s * 0.3,
              height: s * 0.18,
              bottom: s * 0.06,
              right: s * 0.1,
            }}
          />
        </div>

        <div
          aria-hidden="true"
          className="absolute z-10 flex items-center justify-center"
          style={{
            bottom: s * 0.16,
            right: s * 0.18,
          }}
        >
          <span className="relative flex h-3.5 w-3.5">
            <span
              className={`absolute inline-flex h-full w-full rounded-full opacity-75 animate-[dot-ping-soft_2s_infinite] ${
                state === "listening"
                  ? "bg-[var(--clr-accent-400)]"
                  : state === "thinking"
                  ? "bg-amber-400"
                  : state === "responding"
                  ? "bg-emerald-400"
                  : "bg-[var(--clr-brand-300)]"
              }`}
            />
            <span
              className={`relative inline-flex rounded-full h-3.5 w-3.5 border-2 border-white shadow-sm ${
                state === "listening"
                  ? "bg-[var(--clr-accent-500)]"
                  : state === "thinking"
                  ? "bg-[var(--clr-warning)]"
                  : state === "responding"
                  ? "bg-[var(--clr-success)]"
                  : "bg-[var(--clr-brand-500)]"
              }`}
            />
          </span>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-1.5" aria-live="polite">
        <span
          className={`text-[11px] font-semibold tracking-wider uppercase px-3 py-1 rounded-full border shadow-xs transition-all duration-300 ${config.badgeColor}`}
        >
          {config.statusBadge}
        </span>
      </div>
    </div>
  );
}