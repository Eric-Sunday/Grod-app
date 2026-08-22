import React from "react";

export type BadgeVariant =
  | "default"
  | "brand"
  | "care"
  | "success"
  | "warning"
  | "error"
  | "info"
  | "subtle";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: "sm" | "md";
  dot?: boolean;
}

export function Badge({
  variant = "default",
  size = "sm",
  dot = false,
  className = "",
  children,
  ...props
}: BadgeProps) {
  const variantStyles: Record<BadgeVariant, string> = {
    default:
      "bg-[var(--surface-subtle)] text-[var(--text-secondary)] border border-[var(--border-subtle)]",
    brand:
      "bg-[var(--clr-brand-50)] text-[var(--clr-brand-700)] dark:bg-[var(--clr-brand-950)] dark:text-[var(--clr-brand-300)] border border-[var(--clr-brand-200)] dark:border-[var(--clr-brand-800)]",
    care:
      "bg-[var(--clr-care-100)] text-[var(--clr-care-600)] dark:bg-[rgba(231,115,63,0.15)] dark:text-[var(--clr-care-300)] border border-[var(--clr-care-200)]",
    success:
      "bg-[var(--clr-success-bg)] text-[var(--clr-success-fg)] border border-emerald-200 dark:border-emerald-900/50",
    warning:
      "bg-[var(--clr-warning-bg)] text-[var(--clr-warning-fg)] border border-amber-200 dark:border-amber-900/50",
    error:
      "bg-[var(--clr-error-bg)] text-[var(--clr-error-fg)] border border-rose-200 dark:border-rose-900/50",
    info:
      "bg-[var(--clr-info-bg)] text-[var(--clr-info-fg)] border border-blue-200 dark:border-blue-900/50",
    subtle:
      "bg-transparent text-[var(--text-tertiary)] border border-[var(--border-faint)]",
  };

  const dotColors: Record<BadgeVariant, string> = {
    default: "bg-[var(--text-tertiary)]",
    brand: "bg-[var(--clr-brand-500)]",
    care: "bg-[var(--clr-care-500)]",
    success: "bg-[var(--clr-success)]",
    warning: "bg-[var(--clr-warning)]",
    error: "bg-[var(--clr-error)]",
    info: "bg-[var(--clr-info)]",
    subtle: "bg-[var(--text-tertiary)]",
  };

  const sizeStyles = {
    sm: "text-[11px] px-2 py-0.5 gap-1.5 rounded-[var(--radius-full)] font-medium tracking-wide",
    md: "text-xs px-3 py-1 gap-2 rounded-[var(--radius-full)] font-medium",
  };

  return (
    <span
      className={[
        "inline-flex items-center select-none",
        variantStyles[variant],
        sizeStyles[size],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      {dot && (
        <span
          className={`w-1.5 h-1.5 rounded-full ${dotColors[variant]}`}
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  );
}