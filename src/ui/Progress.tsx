import type { HTMLAttributes } from "react";
import { cn } from "@/shared/utils/cn";

export type ProgressVariant = "default" | "success" | "warning" | "error";
export type ProgressSize = "sm" | "md" | "lg";

export interface ProgressProps extends HTMLAttributes<HTMLDivElement> {
  value: number;
  max?: number;
  variant?: ProgressVariant;
  size?: ProgressSize;
  label?: string;
  showValue?: boolean;
  valueLabel?: string;
}

const VARIANT_CLASSES: Record<ProgressVariant, string> = {
  default: "bg-primary",
  success: "bg-emerald-500",
  warning: "bg-amber-500",
  error: "bg-red-500",
};

const SIZE_CLASSES: Record<ProgressSize, string> = {
  sm: "h-1.5",
  md: "h-2",
  lg: "h-3",
};

export function Progress({
  value,
  max = 100,
  variant = "default",
  size = "md",
  label,
  showValue = false,
  valueLabel,
  className,
  "aria-label": ariaLabel,
  ...props
}: ProgressProps) {
  const safeMax = max > 0 ? max : 100;
  const clamped = Math.min(Math.max(value, 0), safeMax);
  const percentage = (clamped / safeMax) * 100;
  const roundedPercentage = Math.round(percentage);
  const displayValue = valueLabel ?? `${roundedPercentage}%`;

  const hasLabel = label !== undefined && label.length > 0;
  const hasHeader = hasLabel || showValue;

  if (!hasHeader) {
    return (
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={Math.round(clamped)}
        aria-label={ariaLabel}
        className={cn(
          "w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#1f2937]",
          SIZE_CLASSES[size],
          className,
        )}
        {...props}
      >
        <div
          className={cn(
            "h-full rounded-full transition-all duration-300",
            VARIANT_CLASSES[variant],
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
    );
  }

  return (
    <div className={cn("w-full space-y-1.5", className)} {...props}>
      <div
        className={cn(
          "flex items-center gap-2 text-xs",
          hasLabel ? "justify-between" : "justify-end",
        )}
      >
        {hasLabel && (
          <span className="font-medium text-slate-700 dark:text-slate-300">
            {label}
          </span>
        )}
        {showValue && (
          <span className="font-mono font-semibold text-slate-500 dark:text-slate-400">
            {displayValue}
          </span>
        )}
      </div>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={Math.round(clamped)}
        aria-label={ariaLabel ?? label}
        aria-valuetext={valueLabel}
        className={cn(
          "w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#1f2937]",
          SIZE_CLASSES[size],
        )}
      >
        <div
          className={cn(
            "h-full rounded-full transition-all duration-300",
            VARIANT_CLASSES[variant],
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
