"use client";

import {
  forwardRef,
  useId,
  useMemo,
  useState,
  type ButtonHTMLAttributes,
} from "react";
import { cn } from "@/shared/utils/cn";

export type SwitchSize = "sm" | "md" | "lg";

export interface SwitchProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  size?: SwitchSize;
  label?: string;
  description?: string;
  className?: string;
}

const TRACK_SIZES: Record<SwitchSize, string> = {
  sm: "h-5 w-9",
  md: "h-6 w-11",
  lg: "h-7 w-14",
};

const THUMB_SIZES: Record<SwitchSize, string> = {
  sm: "h-4 w-4 data-[checked=true]:translate-x-4",
  md: "h-5 w-5 data-[checked=true]:translate-x-5",
  lg: "h-6 w-6 data-[checked=true]:translate-x-7",
};

export const Switch = forwardRef<HTMLButtonElement, SwitchProps>(
  function SwitchRoot(
    {
      checked,
      defaultChecked = false,
      onChange,
      disabled = false,
      size = "md",
      label,
      description,
      className,
      id,
      onClick,
      "aria-label": ariaLabel,
      ...props
    },
    ref,
  ) {
    const [internal, setInternal] = useState(defaultChecked);
    const generatedId = useId();
    const switchId = id ?? (label ? generatedId : undefined);
    const descriptionId =
      description && switchId ? `${switchId}-description` : undefined;

    const isControlled = checked !== undefined;
    const isOn = isControlled ? checked : internal;

    const stateLabel = useMemo(() => (isOn ? "enabled" : "disabled"), [isOn]);

    const toggle = () => {
      if (disabled) return;
      const next = !isOn;
      if (!isControlled) setInternal(next);
      onChange?.(next);
    };

    return (
      <div className={cn("inline-flex items-start gap-3", className)}>
        <button
          ref={ref}
          id={switchId}
          type="button"
          role="switch"
          disabled={disabled}
          aria-checked={isOn}
          aria-label={
            ariaLabel ??
            (!label && !id && !props["aria-labelledby"] ? "Switch" : undefined)
          }
          aria-describedby={props["aria-describedby"] ?? descriptionId}
          aria-disabled={disabled}
          data-state={isOn ? "checked" : "unchecked"}
          onClick={(event) => {
            onClick?.(event);
            if (!event.defaultPrevented) {
              toggle();
            }
          }}
          className={cn(
            "relative shrink-0 rounded-full p-0.5 transition-all outline-hidden",
            "focus-visible:ring-2 focus-visible:ring-primary/40",
            TRACK_SIZES[size],
            isOn ? "bg-primary" : "bg-slate-300 dark:bg-slate-700",
            disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
          )}
          {...props}
        >
          <span
            data-checked={isOn}
            className={cn(
              "block rounded-full bg-white shadow-sm transition-transform duration-200",
              THUMB_SIZES[size],
            )}
          />
        </button>

        {(label ?? description) && (
          <div className="min-w-0">
            {label && (
              <label
                htmlFor={switchId}
                className={cn(
                  "block text-sm font-medium text-slate-900 dark:text-white",
                  disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
                )}
              >
                {label}
              </label>
            )}
            {description && (
              <p
                id={descriptionId}
                className="mt-0.5 text-xs text-slate-500 dark:text-slate-400"
              >
                {description} ({stateLabel})
              </p>
            )}
          </div>
        )}
      </div>
    );
  },
);
