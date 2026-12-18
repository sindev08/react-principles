"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/shared/utils/cn";
import { useAnimatedMount } from "@/shared/hooks/useAnimatedMount";

// ─── Types ────────────────────────────────────────────────────────────────────

export type AlertDialogVariant = "destructive" | "warning" | "default";
export type AlertDialogSize = "sm" | "md" | "lg" | "xl";

export interface AlertDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  cancelLabel?: string;
  confirmLabel?: string;
  variant?: AlertDialogVariant;
  size?: AlertDialogSize;
  isLoading?: boolean;
  closeDisabled?: boolean;
  closeOnEscape?: boolean;
}

// ─── Ref-Counted Body Scroll Lock ─────────────────────────────────────────────

export function acquireBodyScrollLock(): void {
  if (typeof document === "undefined") return;
  const count = Number(document.body.dataset.rpScrollLocks ?? "0");
  if (count === 0) {
    document.body.dataset.rpPrevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  document.body.dataset.rpScrollLocks = String(count + 1);
}

export function releaseBodyScrollLock(): void {
  if (typeof document === "undefined") return;
  const count = Number(document.body.dataset.rpScrollLocks ?? "0");
  if (count <= 0) return;
  const next = count - 1;
  if (next === 0) {
    document.body.style.overflow = document.body.dataset.rpPrevOverflow ?? "";
    delete document.body.dataset.rpScrollLocks;
    delete document.body.dataset.rpPrevOverflow;
  } else {
    document.body.dataset.rpScrollLocks = String(next);
  }
}

// ─── Constants ────────────────────────────────────────────────────────────────

const SIZE_CLASSES: Record<AlertDialogSize, string> = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
  xl: "max-w-xl",
};

const CONFIRM_CLASSES: Record<AlertDialogVariant, string> = {
  destructive: "bg-red-500 hover:bg-red-600 text-white focus-visible:ring-red-400/40",
  warning: "bg-amber-500 hover:bg-amber-600 text-white focus-visible:ring-amber-400/40",
  default: "bg-primary hover:bg-primary/90 text-white focus-visible:ring-primary/40",
};

const ICON_BG: Record<AlertDialogVariant, string> = {
  destructive: "bg-red-100 dark:bg-red-900/30 text-red-500",
  warning: "bg-amber-100 dark:bg-amber-900/30 text-amber-500",
  default: "bg-primary/10 text-primary",
};

// ─── Icons ────────────────────────────────────────────────────────────────────

function VariantIcon({ variant }: { variant: AlertDialogVariant }) {
  if (variant === "destructive") {
    return (
      <svg className="h-5 w-5" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path
          d="M10 2a8 8 0 1 0 0 16A8 8 0 0 0 10 2zm0 5v4m0 2.5v.5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (variant === "warning") {
    return (
      <svg className="h-5 w-5" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path
          d="M8.485 3.495a1.75 1.75 0 0 1 3.03 0l6.28 10.875A1.75 1.75 0 0 1 16.28 17H3.72a1.75 1.75 0 0 1-1.515-2.63L8.485 3.495zM10 8v3m0 2.5v.5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg className="h-5 w-5" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.5" />
      <path d="M10 6v4m0 2.5v.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

// ─── Spinner ──────────────────────────────────────────────────────────────────

function Spinner() {
  return (
    <svg className="h-4 w-4 animate-spin" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" />
      <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

export function AlertDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  cancelLabel = "Cancel",
  confirmLabel = "Confirm",
  variant = "default",
  size = "md",
  isLoading = false,
  closeDisabled = false,
  closeOnEscape = false,
}: AlertDialogProps) {
  const { mounted, visible } = useAnimatedMount(open, 200);
  const panelRef = useRef<HTMLDivElement>(null);
  const baseId = useId();
  const titleId = `${baseId}-title`;
  const descriptionId = `${baseId}-desc`;

  // Freeze content snapshot while open so exit animations never flash empty text
  const [frozen, setFrozen] = useState({
    title,
    description,
    cancelLabel,
    confirmLabel,
    variant,
  });

  if (
    open &&
    (!Object.is(frozen.title, title) ||
      !Object.is(frozen.description, description) ||
      !Object.is(frozen.cancelLabel, cancelLabel) ||
      !Object.is(frozen.confirmLabel, confirmLabel) ||
      !Object.is(frozen.variant, variant))
  ) {
    setFrozen({ title, description, cancelLabel, confirmLabel, variant });
  }

  const active = open
    ? { title, description, cancelLabel, confirmLabel, variant }
    : frozen;

  const isDismissDisabled = isLoading || closeDisabled;

  // Ref-counted body scroll lock
  useEffect(() => {
    if (!open) return;
    acquireBodyScrollLock();
    return () => {
      releaseBodyScrollLock();
    };
  }, [open]);

  // Focus trap + optional Escape dismiss
  useEffect(() => {
    if (!open) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (closeOnEscape && !isLoading && !closeDisabled) {
          e.stopPropagation();
          onClose();
        }
        return;
      }

      if (e.key === "Tab" && panelRef.current) {
        const focusable = panelRef.current.querySelectorAll<HTMLElement>(
          'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])',
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const activeEl = document.activeElement;
        const isInside = activeEl ? panelRef.current.contains(activeEl) : false;

        if (!isInside) {
          e.preventDefault();
          first?.focus();
        } else if (e.shiftKey && activeEl === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && activeEl === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("keydown", handleKey);
    };
  }, [open, closeOnEscape, isLoading, closeDisabled, onClose]);

  if (!mounted || typeof document === "undefined") return null;

  const panel = (
    // Backdrop — clicking does NOT close (intentional)
    <div
      aria-hidden={!open || undefined}
      className={cn(
        "fixed inset-0 z-50 flex items-center justify-center p-4",
        !open && "pointer-events-none",
      )}
    >
      <div
        aria-hidden="true"
        className={cn(
          "absolute inset-0 bg-black/50 backdrop-blur-xs transition-opacity duration-200",
          visible ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />

      <div
        ref={panelRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        className={cn(
          "relative w-full rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-black/20 dark:border-[#1f2937] dark:bg-[#161b22]",
          SIZE_CLASSES[size],
          "transition-all duration-200",
          visible ? "scale-100 opacity-100" : "pointer-events-none scale-95 opacity-0",
        )}
      >
        <div className="p-6">
          {/* Icon + Title */}
          <div className="flex items-start gap-4">
            <div
              className={cn(
                "mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
                ICON_BG[active.variant],
              )}
            >
              <VariantIcon variant={active.variant} />
            </div>
            <div className="min-w-0 flex-1">
              <h2
                id={titleId}
                className="text-base font-semibold leading-snug text-slate-900 dark:text-white"
              >
                {active.title}
              </h2>
              <p
                id={descriptionId}
                className="mt-1.5 text-sm leading-relaxed text-slate-500 dark:text-slate-400"
              >
                {active.description}
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 pb-6">
          <button
            type="button"
            onClick={() => {
              if (!isDismissDisabled) onClose();
            }}
            disabled={isDismissDisabled}
            className={cn(
              "rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition-colors",
              "hover:bg-slate-50 dark:border-[#1f2937] dark:text-slate-300 dark:hover:bg-[#1f2937]",
              "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40",
              "disabled:cursor-not-allowed disabled:opacity-50",
            )}
          >
            {active.cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={cn(
              "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors",
              "focus-visible:outline-hidden focus-visible:ring-2",
              "disabled:cursor-not-allowed disabled:opacity-70",
              CONFIRM_CLASSES[active.variant],
            )}
          >
            {isLoading && <Spinner />}
            {active.confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(panel, document.body);
}
