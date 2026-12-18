"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { cn } from "@/shared/utils/cn";
import { useAnimatedMount } from "@/shared/hooks/useAnimatedMount";

// ─── Types ────────────────────────────────────────────────────────────────────

export type SheetSide = "top" | "right" | "bottom" | "left";
export type SheetSize = "sm" | "md" | "lg" | "xl" | "full" | "content";

export interface SheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  side?: SheetSide;
  size?: SheetSize;
  closeDisabled?: boolean;
  children: ReactNode;
  className?: string;
}

export interface SheetTriggerProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
}

export interface SheetContentProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export interface SheetHeaderProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export interface SheetTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  children: ReactNode;
}

export interface SheetDescriptionProps extends HTMLAttributes<HTMLParagraphElement> {
  children: ReactNode;
}

export interface SheetFooterProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export interface SheetCloseProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children?: ReactNode;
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

// ─── Context ──────────────────────────────────────────────────────────────────

interface SheetContextValue {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  side: SheetSide;
  size: SheetSize;
  closeDisabled: boolean;
}

const SheetContext = createContext<SheetContextValue | null>(null);

function useSheetContext() {
  const context = useContext(SheetContext);
  if (!context) {
    throw new Error("Sheet sub-components must be used inside <Sheet>");
  }
  return context;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const WIDTH_CLASSES: Record<SheetSize, string> = {
  sm: "w-80",
  md: "w-96",
  lg: "w-[512px]",
  xl: "w-[576px]",
  full: "w-full",
  content: "w-auto",
};

const HEIGHT_CLASSES: Record<SheetSize, string> = {
  sm: "h-[50vh]",
  md: "h-[70vh]",
  lg: "h-[85vh]",
  xl: "h-[90vh]",
  full: "h-full",
  content: "h-auto",
};

const SIDE_CLASSES: Record<SheetSide, { panel: string; hidden: string }> = {
  right: { panel: "right-0 inset-y-0", hidden: "translate-x-full" },
  left: { panel: "left-0 inset-y-0", hidden: "-translate-x-full" },
  top: { panel: "top-0 inset-x-0", hidden: "-translate-y-full" },
  bottom: { panel: "bottom-0 inset-x-0", hidden: "translate-y-full" },
};

// ─── Sub-components ───────────────────────────────────────────────────────────

Sheet.Trigger = function SheetTrigger({
  children,
  className,
  onClick,
  ...props
}: SheetTriggerProps) {
  const { open, onOpenChange } = useSheetContext();

  return (
    <button
      type="button"
      onClick={(e) => {
        onClick?.(e);
        onOpenChange(!open);
      }}
      className={cn(
        "inline-flex items-center justify-center rounded-sm px-4 py-2 text-sm font-medium",
        "bg-primary text-white hover:bg-primary/90",
        "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40",
        "disabled:cursor-not-allowed disabled:opacity-50",
        "transition-colors",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
};

Sheet.Header = function SheetHeader({ children, className, ...props }: SheetHeaderProps) {
  return (
    <div
      className={cn("border-b border-slate-100 px-6 pt-6 pb-4 dark:border-[#1f2937]", className)}
      {...props}
    >
      {children}
    </div>
  );
};

Sheet.Title = function SheetTitle({ children, className, ...props }: SheetTitleProps) {
  return (
    <h2
      className={cn("pr-8 text-lg font-semibold text-slate-900 dark:text-white", className)}
      {...props}
    >
      {children}
    </h2>
  );
};

Sheet.Description = function SheetDescription({
  children,
  className,
  ...props
}: SheetDescriptionProps) {
  return (
    <p
      className={cn("mt-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400", className)}
      {...props}
    >
      {children}
    </p>
  );
};

Sheet.Footer = function SheetFooter({ children, className, ...props }: SheetFooterProps) {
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

Sheet.Close = function SheetClose({
  children,
  className,
  onClick,
  disabled,
  ...props
}: SheetCloseProps) {
  const { onOpenChange, closeDisabled } = useSheetContext();
  const isDisabled = disabled ?? closeDisabled;

  return (
    <button
      type="button"
      disabled={isDisabled}
      onClick={(e) => {
        onClick?.(e);
        if (!isDisabled) {
          onOpenChange(false);
        }
      }}
      className={cn(
        "inline-flex items-center justify-center rounded-sm px-4 py-2 text-sm font-medium",
        "bg-slate-100 text-slate-900 dark:bg-[#1f2937] dark:text-white",
        "hover:bg-slate-200 dark:hover:bg-[#161b22]",
        "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40",
        "disabled:cursor-not-allowed disabled:opacity-50",
        "transition-colors",
        className,
      )}
      {...props}
    >
      {children ?? "Close"}
    </button>
  );
};

Sheet.Content = function SheetContent({ children, className, ...props }: SheetContentProps) {
  const { open, onOpenChange, side, size, closeDisabled } = useSheetContext();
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
          onOpenChange(false);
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
    return () => document.removeEventListener("keydown", handleKey);
  }, [open, closeDisabled, onOpenChange]);

  if (!mounted || typeof document === "undefined") return null;

  const { panel, hidden } = SIDE_CLASSES[side];

  return createPortal(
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
          if (!closeDisabled) onOpenChange(false);
        }}
      />

      {/* Panel */}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className={cn(
          "absolute flex flex-col bg-white dark:bg-[#161b22]",
          "border-slate-200 dark:border-[#1f2937]",
          side === "right" && "border-l",
          side === "left" && "border-r",
          side === "top" && "border-b",
          side === "bottom" && "border-t",
          "shadow-2xl shadow-black/20",
          "transition-transform duration-300 ease-in-out",
          side === "top" || side === "bottom"
            ? ["w-full", HEIGHT_CLASSES[size]]
            : ["h-full", WIDTH_CLASSES[size]],
          panel,
          visible ? "translate-x-0 translate-y-0" : ["pointer-events-none", hidden],
          className,
        )}
      >
        {/* Close button */}
        <button
          type="button"
          disabled={closeDisabled}
          onClick={() => {
            if (!closeDisabled) onOpenChange(false);
          }}
          className={cn(
            "absolute right-4 top-4 z-10 rounded-lg p-1.5 text-slate-400 transition-colors",
            "hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-[#1f2937] dark:hover:text-slate-200",
            "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40",
            "disabled:cursor-not-allowed disabled:opacity-50",
          )}
          aria-label="Close sheet"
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

        <div className="flex-1 overflow-y-auto px-6 py-4" {...props}>
          {activeChildren}
        </div>
      </div>
    </div>,
    document.body,
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────

export function Sheet({
  open,
  onOpenChange,
  side = "right",
  size = "md",
  closeDisabled = false,
  children,
}: SheetProps) {
  const contextValue = useMemo<SheetContextValue>(
    () => ({ open, onOpenChange, side, size, closeDisabled }),
    [open, onOpenChange, side, size, closeDisabled],
  );

  return <SheetContext.Provider value={contextValue}>{children}</SheetContext.Provider>;
}
