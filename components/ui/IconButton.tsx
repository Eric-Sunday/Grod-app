"use client";

import React, { forwardRef } from "react";
import { ButtonVariant, ButtonSize } from "./Button";

export interface IconButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  "aria-label": string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      variant = "ghost",
      size = "md",
      isLoading = false,
      "aria-label": ariaLabel,
      className = "",
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const sizeMap: Record<ButtonSize, string> = {
      xs: "w-7 h-7 rounded-[var(--radius-xs)]",
      sm: "w-9 h-9 rounded-[var(--radius-sm)]",
      md: "w-11 h-11 rounded-[var(--radius-md)]",
      lg: "w-13 h-13 rounded-[var(--radius-lg)]",
    };

    const variantStyles: Record<ButtonVariant, string> = {
      primary:
        "bg-[var(--clr-brand-500)] text-white hover:bg-[var(--clr-brand-600)] shadow-[var(--shadow-xs)]",
      secondary:
        "bg-[var(--surface-raised)] text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] border border-[var(--border-default)]",
      ghost:
        "bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-overlay)]",
      destructive:
        "bg-[var(--clr-error-bg)] text-[var(--clr-error)] hover:bg-[var(--clr-error)] hover:text-white",
      outline:
        "bg-transparent text-[var(--clr-brand-600)] border border-[var(--clr-brand-300)] hover:bg-[var(--clr-brand-50)]",
      care:
        "bg-[var(--clr-care-100)] text-[var(--clr-care-600)] hover:bg-[var(--clr-care-200)]",
    };

    return (
      <button
        ref={ref}
        aria-label={ariaLabel}
        disabled={disabled || isLoading}
        aria-disabled={disabled || isLoading}
        className={[
          "inline-flex items-center justify-center cursor-pointer select-none",
          "transition-all duration-[var(--dur-base)] ease-[var(--ease-smooth)]",
          "focus-visible:outline-2 focus-visible:outline-[var(--clr-brand-500)] focus-visible:outline-offset-2",
          "disabled:opacity-50 disabled:cursor-not-allowed active:scale-95",
          sizeMap[size],
          variantStyles[variant],
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        {...props}
      >
        {isLoading ? (
          <span className="inline-block w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin" />
        ) : (
          children
        )}
      </button>
    );
  }
);

IconButton.displayName = "IconButton";