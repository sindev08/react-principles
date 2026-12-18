"use client";

import {
  createContext,
  useContext,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { cn } from "@/shared/utils/cn";

// ─── Types ────────────────────────────────────────────────────────────────────

export type AlertVariant = "default" | "success" | "warning" | "error" | "info";
export type AlertSize = "sm" | "md" | "lg";

export interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  variant?: AlertVariant;
  size?: AlertSize;
  showIcon?: boolean;
  icon?: ReactNode;
  dismissible?: boolean;
  onDismiss?: () => void;
  inline?: boolean;
}

// ─── Context ──────────────────────────────────────────────────────────────────

const AlertContext = createContext<{ inline: boolean }>({ inline: true });

// ─── Constants ────────────────────────────────────────────────────────────────

const VARIANT_CLASSES: Record<AlertVariant, string> = {
  default:
    "border-slate-200 bg-white text-slate-700 dark:border-[#1f2937] dark:bg-[#161b22] dark:text-slate-300",
  success: [
    "border-green-300 bg-green-50 text-green-800 dark:border-green-900 dark:bg-green-950/30 dark:text-slate-300",
    "[&_.alert-title]:text-green-900 dark:[&_.alert-title]:text-white",
    "[&_.alert-desc]:text-green-700 dark:[&_.alert-desc]:text-slate-400",
  ].join(" "),
  warning: [
    "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/30 dark:text-slate-300",
    "[&_.alert-title]:text-amber-900 dark:[&_.alert-title]:text-white",
    "[&_.alert-desc]:text-amber-700 dark:[&_.alert-desc]:text-slate-400",
  ].join(" "),
  error: [
    "border-red-300 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950/30 dark:text-slate-300",
    "[&_.alert-title]:text-red-900 dark:[&_.alert-title]:text-white",
    "[&_.alert-desc]:text-red-700 dark:[&_.alert-desc]:text-slate-400",
  ].join(" "),
  info: [
    "border-blue-300 bg-blue-50 text-blue-800 dark:border-blue-900 dark:bg-blue-950/30 dark:text-slate-300",
    "[&_.alert-title]:text-blue-900 dark:[&_.alert-title]:text-white",
    "[&_.alert-desc]:text-blue-700 dark:[&_.alert-desc]:text-slate-400",
  ].join(" "),
};

const ICON_COLOR_CLASSES: Record<AlertVariant, string> = {
  default: "text-slate-500 dark:text-slate-400",
  success: "text-green-600 dark:text-green-400",
  warning: "text-amber-600 dark:text-amber-400",
  error: "text-red-600 dark:text-red-400",
  info: "text-blue-600 dark:text-blue-400",
};

const SIZE_CLASSES: Record<
  AlertSize,
  { container: string; icon: string; text: string }
> = {
  sm: { container: "px-3 py-2.5 gap-2.5", icon: "h-4 w-4", text: "text-xs" },
  md: { container: "p-4 gap-3", icon: "h-4.5 w-4.5", text: "text-sm" },
  lg: { container: "p-5 gap-3.5", icon: "h-5 w-5", text: "text-base" },
};

function DefaultVariantIcon({
  variant,
  className,
}: {
  variant: AlertVariant;
  className?: string;
}) {
  if (variant === "success") {
    return (
      <svg className={className} viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.6" />
        <path
          d="M6.75 10.25 9 12.5l4.25-4.75"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (variant === "warning") {
    return (
      <svg className={className} viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path
          d="M8.485 3.495a1.75 1.75 0 0 1 3.03 0l6.28 10.875A1.75 1.75 0 0 1 16.28 17H3.72a1.75 1.75 0 0 1-1.515-2.63L8.485 3.495zM10 8v3.25m0 2.25v.5"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (variant === "error") {
    return (
      <svg className={className} viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.6" />
        <path
          d="M12.25 7.75 7.75 12.25M7.75 7.75l4.5 4.5"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M10 9v4.5M10 6.5v.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

export function Alert({
  variant = "default",
  size = "md",
  showIcon = true,
  icon,
  dismissible = true,
  onDismiss,
  inline = true,
  className,
  children,
  ...props
}: AlertProps) {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  const s = SIZE_CLASSES[size];
  const renderedIcon =
    icon !== undefined ? (
      icon
    ) : showIcon ? (
      <DefaultVariantIcon variant={variant} className={s.icon} />
    ) : null;

  return (
    <AlertContext.Provider value={{ inline }}>
      <div
        role="alert"
        className={cn(
          "flex rounded-xl border transition-colors",
          inline ? "items-center" : "items-start",
          s.container,
          s.text,
          VARIANT_CLASSES[variant],
          className,
        )}
        {...props}
      >
        {renderedIcon && (
          <span
            className={cn(
              "shrink-0",
              !inline && "mt-0.5",
              ICON_COLOR_CLASSES[variant],
            )}
          >
            {renderedIcon}
          </span>
        )}

        <div
          className={cn(
            "min-w-0 flex-1",
            inline && "flex flex-wrap items-center gap-x-2.5 gap-y-1",
          )}
        >
          {children}
        </div>

        {dismissible && (
          <button
            type="button"
            aria-label="Dismiss alert"
            onClick={() => {
              setDismissed(true);
              onDismiss?.();
            }}
            className={cn(
              "shrink-0 rounded-md p-1 text-slate-400 transition-colors",
              "hover:bg-black/5 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white",
              "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40",
            )}
          >
            <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M12 4L4 12M4 4l8 8"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            </svg>
          </button>
        )}
      </div>
    </AlertContext.Provider>
  );
}

export function AlertTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h4
      className={cn("alert-title text-sm font-semibold text-slate-900 dark:text-white", className)}
      {...props}
    />
  );
}

export function AlertDescription({
  className,
  ...props
}: HTMLAttributes<HTMLParagraphElement>) {
  const { inline } = useContext(AlertContext);

  return (
    <p
      className={cn(
        "alert-desc text-xs leading-relaxed text-slate-600 dark:text-slate-400",
        !inline && "mt-1 first:mt-0",
        className,
      )}
      {...props}
    />
  );
}

export function AlertFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  const { inline } = useContext(AlertContext);

  return (
    <div
      className={cn(
        "flex items-center gap-2",
        inline ? "ml-auto shrink-0" : "mt-3",
        className,
      )}
      {...props}
    />
  );
}

export function AlertAction({
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={cn(
        "rounded-md bg-primary px-2.5 py-1.5 text-xs font-medium text-white transition-opacity hover:opacity-90",
        "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40",
        className,
      )}
      {...props}
    />
  );
}

Alert.Title = AlertTitle;
Alert.Description = AlertDescription;
Alert.Footer = AlertFooter;
Alert.Action = AlertAction;
