"use client";

import {
  Children,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type TouchEvent,
} from "react";
import { createPortal } from "react-dom";
import { cn } from "@/shared/utils/cn";
import { useAnimatedMount } from "@/shared/hooks/useAnimatedMount";

// ─── Types ────────────────────────────────────────────────────────────────────

export type BottomSheetSize = "sm" | "md" | "lg" | "full";

export interface BottomSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: ReactNode;
  description?: ReactNode;
  footer?: ReactNode;
  size?: BottomSheetSize;
  showHandle?: boolean;
  showCloseButton?: boolean;
  closeDisabled?: boolean;
  desktopCentered?: boolean;
  ariaLabel?: string;
  children: ReactNode;
  className?: string;
}

export interface BottomSheetHeaderProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export interface BottomSheetTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  children: ReactNode;
}

export interface BottomSheetDescriptionProps extends HTMLAttributes<HTMLParagraphElement> {
  children: ReactNode;
}

export interface BottomSheetBodyProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export interface BottomSheetFooterProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export interface BottomSheetCloseProps extends ButtonHTMLAttributes<HTMLButtonElement> {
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

interface BottomSheetContextValue {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  closeDisabled: boolean;
  titleId: string;
  descriptionId: string;
  onTitleMount: (mounted: boolean) => void;
  onDescriptionMount: (mounted: boolean) => void;
}

const BottomSheetContext = createContext<BottomSheetContextValue | null>(null);

function useBottomSheetContext(): BottomSheetContextValue {
  const context = useContext(BottomSheetContext);
  if (!context) {
    throw new Error("BottomSheet sub-components must be used inside <BottomSheet>");
  }
  return context;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const SIZE_MAX_HEIGHT_CLASSES: Record<BottomSheetSize, string> = {
  sm: "max-h-[50dvh]",
  md: "max-h-[75dvh]",
  lg: "max-h-[88dvh]",
  full: "h-[100dvh] max-h-[100dvh] rounded-t-none",
};

const DESKTOP_CENTERED_SIZE_CLASSES: Record<BottomSheetSize, string> = {
  sm: "sm:max-w-sm sm:max-h-[80dvh]",
  md: "sm:max-w-md sm:max-h-[85dvh]",
  lg: "sm:max-w-lg sm:max-h-[88dvh]",
  full: "sm:max-w-2xl sm:h-auto sm:max-h-[92dvh] sm:rounded-2xl",
};

const DESKTOP_DOCKED_SIZE_CLASSES: Record<BottomSheetSize, string> = {
  sm: "sm:max-w-md sm:border-x",
  md: "sm:max-w-lg sm:border-x",
  lg: "sm:max-w-2xl sm:border-x",
  full: "sm:max-w-none",
};

// ─── Sub-components ───────────────────────────────────────────────────────────

function BottomSheetHeader({ children, className, ...props }: BottomSheetHeaderProps) {
  return (
    <div
      className={cn(
        "shrink-0 touch-none select-none border-b border-slate-100 px-5 pt-2 pb-3.5 dark:border-[#1f2937]",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

function BottomSheetTitle({ children, className, id, ...props }: BottomSheetTitleProps) {
  const { titleId, onTitleMount } = useBottomSheetContext();

  useEffect(() => {
    onTitleMount(true);
    return () => onTitleMount(false);
  }, [onTitleMount]);

  return (
    <h2
      id={id ?? titleId}
      className={cn("pr-8 text-lg font-semibold text-slate-900 dark:text-white", className)}
      {...props}
    >
      {children}
    </h2>
  );
}

function BottomSheetDescription({
  children,
  className,
  id,
  ...props
}: BottomSheetDescriptionProps) {
  const { descriptionId, onDescriptionMount } = useBottomSheetContext();

  useEffect(() => {
    onDescriptionMount(true);
    return () => onDescriptionMount(false);
  }, [onDescriptionMount]);

  return (
    <p
      id={id ?? descriptionId}
      className={cn("mt-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400", className)}
      {...props}
    >
      {children}
    </p>
  );
}

const SWIPE_CLOSE_THRESHOLD = 72;

function hasScrolledAncestor(target: EventTarget | null, boundary: HTMLElement | null): boolean {
  let el = target instanceof HTMLElement ? target : null;
  while (el && el !== boundary) {
    if (el.scrollTop > 0) return true;
    el = el.parentElement;
  }
  return false;
}

function BottomSheetBody({ children, className, ...props }: BottomSheetBodyProps) {
  return (
    <div
      className={cn("flex-1 overflow-y-auto overscroll-contain px-5 py-4", className)}
      {...props}
    >
      {children}
    </div>
  );
}

function BottomSheetFooter({ children, className, ...props }: BottomSheetFooterProps) {
  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-end gap-3 border-t border-slate-100 px-5 pt-3.5 pb-1 dark:border-[#1f2937]",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

function BottomSheetClose({
  children = "Close",
  className,
  onClick,
  disabled,
  ...props
}: BottomSheetCloseProps) {
  const { onOpenChange, closeDisabled } = useBottomSheetContext();
  const isDisabled = disabled ?? closeDisabled;

  return (
    <button
      type="button"
      disabled={isDisabled}
      onClick={(event) => {
        onClick?.(event);
        if (!isDisabled) {
          onOpenChange(false);
        }
      }}
      className={cn(
        "inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium transition-colors",
        "bg-slate-100 text-slate-900 hover:bg-slate-200",
        "dark:bg-[#1f2937] dark:text-white dark:hover:bg-[#161b22]",
        "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function BottomSheet({
  open,
  onOpenChange,
  title,
  description,
  footer,
  size = "md",
  showHandle = true,
  showCloseButton = true,
  closeDisabled = false,
  desktopCentered = true,
  ariaLabel,
  children,
  className,
}: BottomSheetProps) {
  const { mounted, visible } = useAnimatedMount(open, 280);
  const panelRef = useRef<HTMLDivElement>(null);
  const baseId = useId();
  const titleId = `${baseId}-title`;
  const descriptionId = `${baseId}-description`;

  const [titleCount, setTitleCount] = useState(0);
  const [descriptionCount, setDescriptionCount] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const dragOffsetRef = useRef(0);
  const dragStartYRef = useRef<number | null>(null);
  const activePointerIdRef = useRef<number | null>(null);

  // Freeze content snapshot while open so exit animations never flash empty content
  const [frozenContent, setFrozenContent] = useState<{
    children: ReactNode;
    title?: ReactNode;
    description?: ReactNode;
    footer?: ReactNode;
  }>({ children, title, description, footer });

  if (
    open &&
    (!Object.is(frozenContent.children, children) ||
      !Object.is(frozenContent.title, title) ||
      !Object.is(frozenContent.description, description) ||
      !Object.is(frozenContent.footer, footer))
  ) {
    setFrozenContent({ children, title, description, footer });
  }

  const activeChildren = open ? children : frozenContent.children;
  const activeTitle = open ? title : frozenContent.title;
  const activeDescription = open ? description : frozenContent.description;
  const activeFooter = open ? footer : frozenContent.footer;

  const onTitleMount = useCallback((isMounted: boolean) => {
    setTitleCount((c) => Math.max(0, c + (isMounted ? 1 : -1)));
  }, []);

  const onDescriptionMount = useCallback((isMounted: boolean) => {
    setDescriptionCount((c) => Math.max(0, c + (isMounted ? 1 : -1)));
  }, []);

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

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (!closeDisabled) {
          event.stopPropagation();
          onOpenChange(false);
        }
        return;
      }

      if (event.key === "Tab" && panelRef.current) {
        const focusable = panelRef.current.querySelectorAll<HTMLElement>(
          'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])',
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement;
        const isInside = active ? panelRef.current.contains(active) : false;

        if (!isInside) {
          event.preventDefault();
          first?.focus();
        } else if (event.shiftKey && active === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && active === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, closeDisabled, onOpenChange]);

  const canStartSwipeDismiss = useCallback(
    (target: EventTarget | null): boolean => {
      if (closeDisabled || !open) return false;
      if (
        desktopCentered &&
        typeof window !== "undefined" &&
        typeof window.matchMedia === "function" &&
        window.matchMedia("(min-width: 640px)").matches
      ) {
        return false;
      }
      if (target instanceof HTMLElement && target.closest("input, textarea, select, [data-no-sheet-drag]")) {
        return false;
      }
      return !hasScrolledAncestor(target, panelRef.current);
    },
    [closeDisabled, open, desktopCentered],
  );

  const finishSwipeDrag = useCallback(() => {
    if (dragStartYRef.current === null) return;
    const shouldClose = dragOffsetRef.current >= SWIPE_CLOSE_THRESHOLD && !closeDisabled;
    dragStartYRef.current = null;
    activePointerIdRef.current = null;
    dragOffsetRef.current = 0;
    setDragOffset(0);
    if (shouldClose) {
      onOpenChange(false);
    }
  }, [closeDisabled, onOpenChange]);

  const handlePanelTouchStart = useCallback(
    (event: TouchEvent<HTMLDivElement>) => {
      if (!canStartSwipeDismiss(event.target)) return;
      dragStartYRef.current = event.touches[0]?.clientY ?? null;
    },
    [canStartSwipeDismiss],
  );

  const handlePanelTouchMove = useCallback(
    (event: TouchEvent<HTMLDivElement>) => {
      if (dragStartYRef.current === null) return;
      const currentY = event.touches[0]?.clientY;
      if (currentY === undefined) return;
      const deltaY = currentY - dragStartYRef.current;
      const nextOffset = deltaY > 0 ? deltaY : 0;
      dragOffsetRef.current = nextOffset;
      setDragOffset(nextOffset);
    },
    [],
  );

  const handlePanelPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (event.pointerType === "touch") return;
      if (event.button !== 0) return;
      if (event.target instanceof HTMLElement && event.target.closest("button, a, [role='button']")) {
        return;
      }
      if (!canStartSwipeDismiss(event.target)) return;
      activePointerIdRef.current = event.pointerId ?? 1;
      dragStartYRef.current = event.clientY;
    },
    [canStartSwipeDismiss],
  );

  const handlePanelPointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (event.pointerType === "touch") return;
      if (dragStartYRef.current === null) return;
      const pointerId = event.pointerId ?? 1;
      if (activePointerIdRef.current !== pointerId) return;
      const deltaY = event.clientY - dragStartYRef.current;
      if (deltaY > 6 && !panelRef.current?.hasPointerCapture?.(pointerId)) {
        try {
          panelRef.current?.setPointerCapture?.(pointerId);
        } catch {
          // Ignore synthetic pointer ids in unit tests
        }
      }
      const nextOffset = deltaY > 0 ? deltaY : 0;
      dragOffsetRef.current = nextOffset;
      setDragOffset(nextOffset);
    },
    [],
  );

  // Prevent browser pull-to-refresh / native scroll hijacking while dragging the sheet down
  useEffect(() => {
    const panel = panelRef.current;
    if (!open || !panel) return;
    const onNativeTouchMove = (event: globalThis.TouchEvent) => {
      if (dragStartYRef.current === null) return;
      const currentY = event.touches[0]?.clientY;
      if (currentY === undefined) return;
      if (currentY - dragStartYRef.current > 4 && event.cancelable) {
        event.preventDefault();
      }
    };
    panel.addEventListener("touchmove", onNativeTouchMove, { passive: false });
    return () => panel.removeEventListener("touchmove", onNativeTouchMove);
  }, [open, mounted]);

  const contextValue = useMemo<BottomSheetContextValue>(
    () => ({
      open,
      onOpenChange,
      closeDisabled,
      titleId,
      descriptionId,
      onTitleMount,
      onDescriptionMount,
    }),
    [open, onOpenChange, closeDisabled, titleId, descriptionId, onTitleMount, onDescriptionMount],
  );

  const hasCompoundSections = useMemo(() => {
    return Children.toArray(activeChildren).some(
      (child) =>
        isValidElement(child) &&
        (child.type === BottomSheetHeader ||
          child.type === BottomSheetBody ||
          child.type === BottomSheetFooter),
    );
  }, [activeChildren]);

  if (!mounted || typeof document === "undefined") return null;

  const hasShorthandHeader = activeTitle !== undefined || activeDescription !== undefined;

  return createPortal(
    <BottomSheetContext.Provider value={contextValue}>
      <div
        className={cn("fixed inset-0 z-50", !open && "pointer-events-none")}
        aria-hidden={!open || undefined}
      >
        {/* Backdrop */}
        <div
          aria-hidden="true"
          onClick={() => {
            if (!closeDisabled) onOpenChange(false);
          }}
          className={cn(
            "fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity duration-300 motion-reduce:transition-none",
            visible ? "opacity-100" : "pointer-events-none opacity-0",
          )}
        />

        {/* Sheet / Modal Panel */}
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleCount > 0 ? titleId : undefined}
          aria-describedby={descriptionCount > 0 ? descriptionId : undefined}
          aria-label={
            titleCount === 0
              ? ariaLabel ?? (typeof activeTitle === "string" ? activeTitle : "Bottom sheet")
              : undefined
          }
          onClick={(event) => event.stopPropagation()}
          onTouchStart={handlePanelTouchStart}
          onTouchMove={handlePanelTouchMove}
          onTouchEnd={finishSwipeDrag}
          onTouchCancel={finishSwipeDrag}
          onPointerDown={handlePanelPointerDown}
          onPointerMove={handlePanelPointerMove}
          onPointerUp={finishSwipeDrag}
          onPointerCancel={finishSwipeDrag}
          style={dragOffset > 0 ? { translate: `0 ${dragOffset}px` } : undefined}
          className={cn(
            "fixed inset-x-0 bottom-0 z-50 mx-auto flex w-full flex-col overflow-hidden overscroll-contain rounded-t-2xl",
            "border-t border-slate-200 bg-white text-slate-900 shadow-2xl shadow-black/20",
            "dark:border-[#1f2937] dark:bg-[#161b22] dark:text-white",
            "pb-[max(1rem,env(safe-area-inset-bottom))]",
            dragOffset > 0
              ? "transition-none"
              : "transition-all duration-300 ease-out motion-reduce:transition-none",
            SIZE_MAX_HEIGHT_CLASSES[size],
            desktopCentered
              ? [
                  "sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2",
                  "sm:rounded-2xl sm:border sm:pb-4",
                  DESKTOP_CENTERED_SIZE_CLASSES[size],
                ]
              : DESKTOP_DOCKED_SIZE_CLASSES[size],
            desktopCentered
              ? visible
                ? dragOffset > 0
                  ? "opacity-100 sm:-translate-y-1/2 sm:scale-100"
                  : "translate-y-0 opacity-100 sm:-translate-y-1/2 sm:scale-100"
                : "pointer-events-none translate-y-full opacity-100 sm:-translate-y-[46%] sm:scale-95 sm:opacity-0"
              : visible
                ? dragOffset > 0
                  ? undefined
                  : "translate-y-0"
                : "pointer-events-none translate-y-full",
            className,
          )}
        >
          {/* Mobile Drag Handle */}
          {showHandle && (
            <div
              className={cn(
                "shrink-0 touch-none pt-3 pb-1.5 cursor-grab active:cursor-grabbing",
                desktopCentered && "sm:hidden",
              )}
              aria-hidden="true"
            >
              <div className="mx-auto h-1.5 w-10 rounded-full bg-slate-300 dark:bg-slate-600" />
            </div>
          )}

          {/* Close Button */}
          {showCloseButton && (
            <button
              type="button"
              disabled={closeDisabled}
              onClick={() => {
                if (!closeDisabled) onOpenChange(false);
              }}
              aria-label="Close"
              className={cn(
                "absolute right-4 top-3.5 z-10 rounded-lg p-1.5 text-slate-400 transition-colors",
                "hover:bg-slate-100 hover:text-slate-600",
                "dark:hover:bg-[#1f2937] dark:hover:text-slate-200",
                "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40",
                "disabled:cursor-not-allowed disabled:opacity-50",
              )}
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
          )}

          {/* Shorthand Header */}
          {hasShorthandHeader && (
            <BottomSheetHeader className={cn(!showHandle && "pt-5", desktopCentered && "sm:pt-5")}>
              {activeTitle !== undefined && <BottomSheetTitle>{activeTitle}</BottomSheetTitle>}
              {activeDescription !== undefined && (
                <BottomSheetDescription>{activeDescription}</BottomSheetDescription>
              )}
            </BottomSheetHeader>
          )}

          {/* Content */}
          {hasCompoundSections ? (
            activeChildren
          ) : (
            <BottomSheetBody
              className={cn(
                !hasShorthandHeader && showCloseButton && "pt-8",
              )}
            >
              {activeChildren}
            </BottomSheetBody>
          )}

          {/* Shorthand Footer */}
          {activeFooter !== undefined && <BottomSheetFooter>{activeFooter}</BottomSheetFooter>}
        </div>
      </div>
    </BottomSheetContext.Provider>,
    document.body,
  );
}

BottomSheet.Header = BottomSheetHeader;
BottomSheet.Title = BottomSheetTitle;
BottomSheet.Description = BottomSheetDescription;
BottomSheet.Body = BottomSheetBody;
BottomSheet.Footer = BottomSheetFooter;
BottomSheet.Close = BottomSheetClose;
