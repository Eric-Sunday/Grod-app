import React from "react";

export interface ProgressProps {
  value: number;
  max?: number;
  variant?: "brand" | "care" | "success" | "warning";
  size?: "sm" | "md" | "lg";
  label?: string;
  showValue?: boolean;
  className?: string;
}

export function Progress({
  value,
  max = 100,
  variant = "brand",
  size = "md",
  label,
  showValue = false,
  className = "",
}: ProgressProps) {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));

  const sizeStyles = {
    sm: "h-1.5",
    md: "h-2.5",
    lg: "h-4",
  };

  const variantStyles = {
    brand: "bg-gradient-to-r from-[var(--clr-brand-400)] to-[var(--clr-brand-500)]",
    care:  "bg-gradient-to-r from-[var(--clr-care-400)] to-[var(--clr-care-500)]",
    success: "bg-gradient-to-r from-emerald-400 to-emerald-600",
    warning: "bg-gradient-to-r from-amber-400 to-amber-600",
  };

  return (
    <div className={["w-full space-y-1.5", className].filter(Boolean).join(" ")}>
      {(label || showValue) && (
        <div className="flex justify-between items-center text-xs font-medium text-[var(--text-secondary)]">
          {label && <span>{label}</span>}
          {showValue && <span>{Math.round(percentage)}%</span>}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={label || "Progress indicator"}
        className={`w-full overflow-hidden rounded-full bg-[var(--surface-subtle)] border border-[var(--border-faint)] ${sizeStyles[size]}`}
      >
        <div
          className={`h-full rounded-full transition-all duration-500 ease-[var(--ease-smooth)] ${variantStyles[variant]}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

export interface CircularProgressProps {
  value: number;
  size?: number;
  strokeWidth?: number;
  variant?: "brand" | "care" | "success";
  label?: string;
  sublabel?: string;
}

export function CircularProgress({
  value,
  size = 90,
  strokeWidth = 8,
  variant = "brand",
  label,
  sublabel,
}: CircularProgressProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const percentage = Math.min(100, Math.max(0, value));
  const offset = circumference - (percentage / 100) * circumference;

  const colorMap = {
    brand: "text-[var(--clr-brand-500)]",
    care: "text-[var(--clr-care-500)]",
    success: "text-[var(--clr-success)]",
  };

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-[var(--surface-subtle)]"
          fill="transparent"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className={`transition-all duration-700 ease-[var(--ease-smooth)] ${colorMap[variant]}`}
          fill="transparent"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        {label ? (
          <span className="text-sm font-bold text-[var(--text-primary)]">{label}</span>
        ) : (
          <span className="text-sm font-bold text-[var(--text-primary)]">{percentage}%</span>
        )}
        {sublabel && (
          <span className="text-[10px] text-[var(--text-tertiary)] tracking-tight">{sublabel}</span>
        )}
      </div>
    </div>
  );
}