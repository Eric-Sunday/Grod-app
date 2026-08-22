"use client";

import React, { forwardRef } from "react";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "ghost"
  | "destructive"
  | "outline"
  | "care";

export type ButtonSize = "xs" | "sm" | "md" | "lg";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      size = "md",
      isLoading = false,
      leftIcon,
      rightIcon,
      fullWidth = false,
      className = "",
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const baseStyles = [
      "inline-flex items-center justify-center font-medium select-none cursor-pointer",
      "transition-all duration-[var(--dur-base)] ease-[var(--ease-smooth)]",
      "focus-visible:outline-2 focus-visible:outline-[var(--clr-brand-500)] focus-visible:outline-offset-2",
      "disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none active:scale-[0.98]",
    ];

    const variantStyles: Record<ButtonVariant, string> = {
      primary:
        "bg-[var(--clr-brand-500)] text-white hover:bg-[var(--clr-brand-600)] shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-md)] active:bg-[var(--clr-brand-700)] border border-transparent",
      secondary:
        "bg-[var(--surface-raised)] text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] border border-[var(--border-default)] hover:border-[var(--border-strong)] shadow-[var(--shadow-xs)]",
      ghost:
        "bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-overlay)] border border-transparent",
      destructive:
        "bg-[var(--clr-error)] text-white hover:bg-[#b91c1c] shadow-[var(--shadow-sm)] border border-transparent",
      outline:
        "bg-transparent text-[var(--clr-brand-600)] border border-[var(--clr-brand-400)] hover:bg-[var(--clr-brand-50)] dark:hover:bg-[var(--clr-brand-950)]",
      care:
        "bg-gradient-to-r from-[var(--clr-care-500)] to-[var(--clr-care-600)] text-white hover:opacity-95 shadow-[var(--shadow-care)] border border-transparent",
    };

    const sizeStyles: Record<ButtonSize, string> = {
      xs: "h-7 px-2.5 text-xs gap-1.5 rounded-[var(--radius-xs)]",
      sm: "h-9 px-3.5 text-xs gap-2 rounded-[var(--radius-sm)]",
      md: "h-11 px-5 text-sm gap-2.5 rounded-[var(--radius-md)]",
      lg: "h-13 px-6 text-base gap-3 rounded-[var(--radius-lg)]",
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        aria-disabled={disabled || isLoading}
        className={[
          ...baseStyles,
          variantStyles[variant],
          sizeStyles[size],
          fullWidth ? "w-full" : "",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        {...props}
      >
        {isLoading ? (
          <span
            className="inline-block w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin"
            aria-hidden="true"
          />
        ) : (
          leftIcon && <span className="flex-shrink-0">{leftIcon}</span>
        )}
        <span>{children}</span>
        {!isLoading && rightIcon && (
          <span className="flex-shrink-0">{rightIcon}</span>
        )}
      </button>
    );
  }
);

Button.displayName = "Button";