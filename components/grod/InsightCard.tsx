import React from "react";
import { Card } from "../ui/Card";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";

export type InsightType = "care" | "tip" | "alert" | "routine";

export interface InsightCardProps {
  type?: InsightType;
  title: string;
  description: string;
  timestamp?: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
  className?: string;
}

export function InsightCard({
  type = "care",
  title,
  description,
  timestamp,
  actionLabel,
  onAction,
  icon,
  className = "",
}: InsightCardProps) {
  const typeConfig = {
    care: {
      badge: "Maternal Care",
      badgeVariant: "care" as const,
      cardVariant: "care" as const,
      iconColor: "text-[var(--clr-care-600)]",
    },
    tip: {
      badge: "Grod Insight",
      badgeVariant: "brand" as const,
      cardVariant: "brand" as const,
      iconColor: "text-[var(--clr-brand-600)]",
    },
    alert: {
      badge: "Important",
      badgeVariant: "warning" as const,
      cardVariant: "raised" as const,
      iconColor: "text-[var(--clr-warning)]",
    },
    routine: {
      badge: "Daily Habit",
      badgeVariant: "info" as const,
      cardVariant: "default" as const,
      iconColor: "text-[var(--clr-info)]",
    },
  };

  const { badge, badgeVariant, cardVariant, iconColor } = typeConfig[type];

  return (
    <Card
      variant={cardVariant}
      padding="md"
      className={["text-left space-y-3.5", className].filter(Boolean).join(" ")}
    >
      <div className="flex items-center justify-between gap-3">
        <Badge variant={badgeVariant} size="sm" dot>
          {badge}
        </Badge>
        {timestamp && (
          <span className="text-[11px] text-[var(--text-tertiary)]">
            {timestamp}
          </span>
        )}
      </div>

      <div className="flex items-start gap-3">
        {icon && (
          <div
            className={`w-9 h-9 rounded-[var(--radius-md)] bg-[var(--surface-card)] flex items-center justify-center shadow-xs flex-shrink-0 mt-0.5 ${iconColor}`}
            aria-hidden="true"
          >
            {icon}
          </div>
        )}
        <div className="space-y-1">
          <h4 className="text-sm sm:text-base font-semibold text-[var(--text-primary)] leading-snug">
            {title}
          </h4>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
            {description}
          </p>
        </div>
      </div>

      {actionLabel && (
        <div className="pt-1 flex justify-end">
          <Button
            variant={type === "care" ? "care" : "secondary"}
            size="xs"
            onClick={onAction}
          >
            {actionLabel}
          </Button>
        </div>
      )}
    </Card>
  );
}