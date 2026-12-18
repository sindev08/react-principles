"use client";

import {
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { cn } from "@/shared/utils/cn";
import { useAnimatedMount } from "@/shared/hooks/useAnimatedMount";

// ─── Types ────────────────────────────────────────────────────────────────────

export type DialogSize = "sm" | "md" | "lg" | "xl";

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  size?: DialogSize;
  closeDisabled?: boolean;
  children: ReactNode;
  className?: string;
}

export interface DialogHeaderProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export interface DialogTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  children: ReactNode;
}

export interface DialogDescriptionProps extends HTMLAttributes<HTMLParagraphElement> {
  children: ReactNode;
}

export interface DialogContentProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export interface DialogFooterProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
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

const SIZE_CLASSES: Record<DialogSize, string> = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
  xl: "max-w-xl",
};

// ─── Sub-components ───────────────────────────────────────────────────────────

Dialog.Header = function DialogHeader({ children, className, ...props }: DialogHeaderProps) {
  return (
    <div className={cn("px-6 pt-6 pb-4", className)} {...props}>
      {children}
    </div>
  );
};

Dialog.Title = function DialogTitle({ children, className, ...props }: DialogTitleProps) {
  return (
    <h2
      className={cn("pr-8 text-lg font-semibold text-slate-900 dark:text-white", className)}
      {...props}
    >
      {children}
    </h2>
  );
};

Dialog.Description = function DialogDescription({
  children,
  className,
  ...props
}: DialogDescriptionProps) {
  return (
    <p
      className={cn("mt-1.5 text-sm leading-relaxed text-slate-500 dark:text-slate-400", className)}
      {...props}
    >
      {children}
    </p>
  );
};

Dialog.Content = function DialogContent({ children, className, ...props }: DialogContentProps) {
  return (
    <div className={cn("px-6 py-2", className)} {...props}>
      {children}
    </div>
  );
};

Dialog.Footer = function DialogFooter({ children, className, ...props }: DialogFooterProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-end gap-3 border-t border-slate-100 px-6 py-4 dark:border-[#1f2937]",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
};

// ─── Dialog ───────────────────────────────────────────────────────────────────

export function Dialog({
  open,
  onClose,
  size = "md",
  closeDisabled = false,
  children,
  className,
}: DialogProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const { mounted, visible } = useAnimatedMount(open, 200);

  // Freeze children snapshot while open so exit animations never flash empty content
  const [frozenChildren, setFrozenChildren] = useState<ReactNode>(children);
  if (open && !Object.is(frozenChildren, children)) {
    setFrozenChildren(children);
  }
  const activeChildren = open ? children : frozenChildren;

  // Ref-counted body scroll lock
  useEffect(() => {
    if (!open) return;
    acquireBodyScrollLock();
    return () => {
      releaseBodyScrollLock();
    };
  }, [open]);

  // Escape key & focus trap
  useEffect(() => {
    if (!open) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (!closeDisabled) {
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
        const active = document.activeElement;
        const isInside = active ? panelRef.current.contains(active) : false;

        if (!isInside) {
          e.preventDefault();
          first?.focus();
        } else if (e.shiftKey && active === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && active === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("keydown", handleKey);
    };
  }, [open, closeDisabled, onClose]);

  if (!mounted || typeof document === "undefined") return null;

  const panel = (
    <div
      ref={overlayRef}
      aria-hidden={!open || undefined}
      className={cn(
        "fixed inset-0 z-50 flex items-center justify-center p-4",
        !open && "pointer-events-none",
      )}
      onClick={(e) => {
        if (e.target === overlayRef.current && !closeDisabled) {
          onClose();
        }
      }}
    >
      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={() => {
          if (!closeDisabled) onClose();
        }}
        className={cn(
          "absolute inset-0 bg-black/50 backdrop-blur-xs transition-opacity duration-200",
          visible ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />

      {/* Panel */}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className={cn(
          "relative w-full rounded-2xl bg-white shadow-2xl shadow-black/20 dark:bg-[#161b22]",
          "border border-slate-200 dark:border-[#1f2937]",
          "transition-all duration-200",
          visible ? "scale-100 opacity-100" : "pointer-events-none scale-95 opacity-0",
          SIZE_CLASSES[size],
          className,
        )}
      >
        {/* Close button */}
        <button
          type="button"
          disabled={closeDisabled}
          onClick={() => {
            if (!closeDisabled) onClose();
          }}
          className={cn(
            "absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition-colors",
            "hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-[#1f2937] dark:hover:text-slate-200",
            "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40",
            "disabled:cursor-not-allowed disabled:opacity-50",
          )}
          aria-label="Close dialog"
        >
          <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M12 4L4 12M4 4l8 8"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </button>

        {activeChildren}
      </div>
    </div>
  );

  return createPortal(panel, document.body);
}
