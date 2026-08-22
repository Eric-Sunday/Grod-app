import React from "react";

export type CardVariant =
  | "default"
  | "raised"
  | "glass"
  | "interactive"
  | "care"
  | "brand";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  padding?: "none" | "sm" | "md" | "lg";
  as?: React.ElementType;
}

export function Card({
  variant = "default",
  padding = "md",
  as: Component = "div",
  className = "",
  children,
  ...props
}: CardProps) {
  const variantStyles: Record<CardVariant, string> = {
    default:
      "bg-[var(--surface-card)] border border-[var(--border-subtle)] shadow-[var(--shadow-sm)]",
    raised:
      "bg-[var(--surface-raised)] border border-[var(--border-default)] shadow-[var(--shadow-md)]",
    glass:
      "bg-[var(--surface-glass)] backdrop-blur-xl border border-[var(--border-subtle)] shadow-[var(--shadow-lg)]",
    interactive:
      "bg-[var(--surface-card)] border border-[var(--border-subtle)] shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-lg)] hover:border-[var(--border-brand)] hover:-translate-y-0.5 cursor-pointer transition-all duration-[var(--dur-base)] ease-[var(--ease-smooth)]",
    care:
      "bg-gradient-to-br from-[var(--surface-card)] via-[var(--clr-care-50)] to-[var(--surface-card)] border border-[var(--clr-care-200)] shadow-[var(--shadow-care)]",
    brand:
      "bg-gradient-to-br from-[var(--surface-card)] via-[var(--clr-brand-50)] to-[var(--surface-card)] border border-[var(--clr-brand-200)] shadow-[var(--shadow-brand)]",
  };

  const paddingStyles = {
    none: "p-0",
    sm: "p-3.5 sm:p-4",
    md: "p-5 sm:p-6",
    lg: "p-6 sm:p-8",
  };

  return (
    <Component
      className={[
        "rounded-[var(--radius-xl)] transition-all",
        variantStyles[variant],
        paddingStyles[padding],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      {children}
    </Component>
  );
}

export function CardHeader({
  className = "",
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={["flex items-center justify-between gap-4 mb-3", className]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardTitle({
  className = "",
  children,
  as: Component = "h3",
  ...props
}: React.HTMLAttributes<HTMLHeadingElement> & { as?: React.ElementType }) {
  return (
    <Component
      className={[
        "text-base sm:text-lg font-semibold tracking-tight text-[var(--text-primary)]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      {children}
    </Component>
  );
}

export function CardDescription({
  className = "",
  children,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={[
        "text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      {children}
    </p>
  );
}