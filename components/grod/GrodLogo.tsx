import React from "react";

export interface GrodLogoProps {
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
  symbolOnly?: boolean;
  className?: string;
}

export function GrodLogo({
  size = "md",
  showTagline = false,
  symbolOnly = false,
  className = "",
}: GrodLogoProps) {
  const sizeConfig = {
    sm: {
      symbolSize: 28,
      textSize: "text-lg",
      iconSize: 14,
      gap: "gap-2",
    },
    md: {
      symbolSize: 36,
      textSize: "text-2xl",
      iconSize: 18,
      gap: "gap-2.5",
    },
    lg: {
      symbolSize: 48,
      textSize: "text-3xl sm:text-4xl",
      iconSize: 24,
      gap: "gap-3.5",
    },
  };

  const { symbolSize, textSize, iconSize, gap } = sizeConfig[size];

  return (
    <div className={["inline-flex items-center select-none", gap, className].filter(Boolean).join(" ")}>
      <div
        className="relative flex items-center justify-center rounded-[var(--radius-md)] flex-shrink-0 shadow-[var(--shadow-sm)]"
        style={{
          width: symbolSize,
          height: symbolSize,
          background: "linear-gradient(135deg, var(--clr-brand-500) 0%, var(--clr-accent-500) 100%)",
        }}
        aria-hidden="true"
      >
        <div className="absolute inset-0 rounded-[var(--radius-md)] bg-white/15 backdrop-blur-[1px]" />
        <svg
          width={iconSize}
          height={iconSize}
          viewBox="0 0 24 24"
          fill="none"
          stroke="white"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="relative z-10 drop-shadow-sm"
        >
          <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
        </svg>
      </div>

      {!symbolOnly && (
        <div className="flex flex-col text-left">
          <span
            className={[
              "font-extrabold tracking-tight leading-none text-[var(--text-primary)]",
              textSize,
            ].join(" ")}
          >
            Grod
          </span>
          {showTagline && (
            <span className="text-[11px] font-normal text-[var(--text-tertiary)] tracking-normal mt-0.5">
              Personal Health Companion
            </span>
          )}
        </div>
      )}
    </div>
  );
}