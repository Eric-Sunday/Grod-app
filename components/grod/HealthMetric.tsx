import React from "react";
import { Card } from "../ui/Card";
import { Badge } from "../ui/Badge";
import { Progress } from "../ui/Progress";

export interface HealthMetricProps {
  title: string;
  value: string | number;
  unit?: string;
  subtitle?: string;
  status?: "optimal" | "normal" | "attention" | "care";
  statusText?: string;
  icon?: React.ReactNode;
  progressValue?: number;
  className?: string;
}

export function HealthMetric({
  title,
  value,
  unit,
  subtitle,
  status = "normal",
  statusText,
  icon,
  progressValue,
  className = "",
}: HealthMetricProps) {
  const badgeVariants = {
    optimal: "success",
    normal: "brand",
    attention: "warning",
    care: "care",
  } as const;

  return (
    <Card
      variant="default"
      padding="sm"
      className={["flex flex-col justify-between gap-3 text-left", className]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[var(--text-secondary)]">
          {title}
        </span>
        {icon && (
          <div className="w-7 h-7 rounded-[var(--radius-sm)] flex items-center justify-center bg-[var(--surface-subtle)] text-[var(--clr-brand-600)]">
            {icon}
          </div>
        )}
      </div>

      <div className="space-y-1">
        <div className="flex items-baseline gap-1.5">
          <span className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
            {value}
          </span>
          {unit && (
            <span className="text-xs font-medium text-[var(--text-tertiary)]">
              {unit}
            </span>
          )}
        </div>

        {subtitle && (
          <p className="text-xs text-[var(--text-tertiary)] leading-tight">
            {subtitle}
          </p>
        )}
      </div>

      {progressValue !== undefined && (
        <Progress
          value={progressValue}
          size="sm"
          variant={status === "care" ? "care" : "brand"}
        />
      )}

      {statusText && (
        <div className="pt-1">
          <Badge variant={badgeVariants[status]} size="sm" dot>
            {statusText}
          </Badge>
        </div>
      )}
    </Card>
  );
}