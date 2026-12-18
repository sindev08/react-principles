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

export type DrawerSide = "right" | "left";
export type DrawerSize = "sm" | "md" | "lg" | "full";

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  side?: DrawerSide;
  size?: DrawerSize;
  closeDisabled?: boolean;
  children: ReactNode;
  className?: string;
}

export interface DrawerHeaderProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export interface DrawerTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  children: ReactNode;
}

export interface DrawerDescriptionProps extends HTMLAttributes<HTMLParagraphElement> {
  children: ReactNode;
}

export interface DrawerContentProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export interface DrawerFooterProps extends HTMLAttributes<HTMLDivElement> {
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

const SIZE_CLASSES: Record<DrawerSize, string> = {
  sm: "w-80",
  md: "w-96",
  lg: "w-lg",
  full: "w-full",
};

const SIDE_CLASSES: Record<DrawerSide, { panel: string; hidden: string }> = {
  right: { panel: "right-0 inset-y-0", hidden: "translate-x-full" },
  left: { panel: "left-0 inset-y-0", hidden: "-translate-x-full" },
};

// ─── Sub-components ───────────────────────────────────────────────────────────

Drawer.Header = function DrawerHeader({ children, className, ...props }: DrawerHeaderProps) {
  return (
    <div
      className={cn("border-b border-slate-100 px-6 pt-6 pb-4 dark:border-[#1f2937]", className)}
      {...props}
    >
      {children}
    </div>
  );
};

Drawer.Title = function DrawerTitle({ children, className, ...props }: DrawerTitleProps) {
  return (
    <h2
      className={cn("pr-8 text-lg font-semibold text-slate-900 dark:text-white", className)}
      {...props}
    >
      {children}
    </h2>
  );
};

Drawer.Description = function DrawerDescription({
  children,
  className,
  ...props
}: DrawerDescriptionProps) {
  return (
    <p
      className={cn("mt-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400", className)}
      {...props}
    >
      {children}
    </p>
  );
};

Drawer.Content = function DrawerContent({ children, className, ...props }: DrawerContentProps) {
  return (
    <div className={cn("flex-1 overflow-y-auto px-6 py-4", className)} {...props}>
      {children}
    </div>
  );
};

Drawer.Footer = function DrawerFooter({ children, className, ...props }: DrawerFooterProps) {
  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-end gap-3 border-t border-slate-100 px-6 py-4 dark:border-[#1f2937]",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
};

// ─── Drawer ───────────────────────────────────────────────────────────────────

export function Drawer({
  open,
  onClose,
  side = "right",
  size = "md",
  closeDisabled = false,
  children,
  className,
}: DrawerProps) {
  const { mounted, visible } = useAnimatedMount(open, 300);
  const panelRef = useRef<HTMLDivElement>(null);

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

  const { panel, hidden } = SIDE_CLASSES[side];

  const drawer = (
    <div
      aria-hidden={!open || undefined}
      className={cn("fixed inset-0 z-50 flex", !open && "pointer-events-none")}
    >
      {/* Backdrop */}
      <div
        aria-hidden="true"
        className={cn(
          "absolute inset-0 bg-black/50 backdrop-blur-xs transition-opacity duration-300",
          visible ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        onClick={() => {
          if (!closeDisabled) onClose();
        }}
      />

      {/* Panel */}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className={cn(
          "absolute flex h-full flex-col bg-white dark:bg-[#161b22]",
          "border-slate-200 dark:border-[#1f2937]",
          side === "right" ? "border-l" : "border-r",
          "shadow-2xl shadow-black/20",
          "transition-transform duration-300 ease-in-out",
          visible ? "translate-x-0" : ["pointer-events-none", hidden],
          SIZE_CLASSES[size],
          panel,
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
            "absolute right-4 top-4 z-10 rounded-lg p-1.5 text-slate-400 transition-colors",
            "hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-[#1f2937] dark:hover:text-slate-200",
            "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40",
            "disabled:cursor-not-allowed disabled:opacity-50",
          )}
          aria-label="Close drawer"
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

  return createPortal(drawer, document.body);
}
