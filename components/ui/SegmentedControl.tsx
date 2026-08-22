"use client";

import React from "react";

export interface SegmentedControlOption<T extends string> {
  value: T;
  label: string;
  icon?: React.ReactNode;
  badge?: string;
}

export interface SegmentedControlProps<T extends string> {
  options: SegmentedControlOption<T>[];
  value: T;
  onChange: (value: T) => void;
  size?: "sm" | "md" | "lg";
  className?: string;
  ariaLabel?: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  size = "md",
  className = "",
  ariaLabel = "Control selector",
}: SegmentedControlProps<T>) {
  const sizeContainer = {
    sm: "p-1 gap-1 rounded-[var(--radius-md)]",
    md: "p-1.5 gap-1.5 rounded-[var(--radius-lg)]",
    lg: "p-2 gap-2 rounded-[var(--radius-xl)]",
  };

  const sizeButton = {
    sm: "py-1.5 px-3 text-xs gap-1.5 rounded-[var(--radius-sm)]",
    md: "py-2.5 px-4 text-sm gap-2 rounded-[var(--radius-md)]",
    lg: "py-3.5 px-6 text-base gap-2.5 rounded-[var(--radius-lg)]",
  };

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={[
        "inline-flex items-center bg-[var(--surface-subtle)] border border-[var(--border-subtle)] w-full max-w-xl shadow-[var(--shadow-xs)]",
        sizeContainer[size],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {options.map((opt) => {
        const isSelected = opt.value === value;
        return (
          <button
            key={opt.value}
            role="radio"
            aria-checked={isSelected}
            onClick={() => onChange(opt.value)}
            className={[
              "flex-1 inline-flex items-center justify-center font-medium transition-all duration-[var(--dur-base)] ease-[var(--ease-smooth)] select-none cursor-pointer",
              "focus-visible:outline-2 focus-visible:outline-[var(--clr-brand-500)] focus-visible:outline-offset-2",
              sizeButton[size],
              isSelected
                ? "bg-[var(--surface-raised)] text-[var(--clr-brand-700)] dark:text-[var(--clr-brand-300)] shadow-[var(--shadow-sm)] font-semibold border border-[var(--border-faint)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-overlay)] border border-transparent",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            {opt.icon && (
              <span
                className={`transition-colors ${
                  isSelected ? "text-[var(--clr-brand-500)]" : "text-[var(--text-tertiary)]"
                }`}
              >
                {opt.icon}
              </span>
            )}
            <span>{opt.label}</span>
            {opt.badge && (
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[var(--clr-brand-100)] text-[var(--clr-brand-700)] font-semibold">
                {opt.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}