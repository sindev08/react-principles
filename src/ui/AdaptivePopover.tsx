"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { cn } from "@/shared/utils/cn";
import { useAnimatedMount } from "@/shared/hooks/useAnimatedMount";
import { BottomSheet, type BottomSheetSize } from "./BottomSheet";

// ─── Types ────────────────────────────────────────────────────────────────────

export type AdaptivePopoverAlign = "start" | "center" | "end";
export type AdaptivePopoverPlacement = "top" | "bottom";

export interface AdaptivePopoverProps {
  triggerRef: RefObject<HTMLElement | null>;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mobileTitle?: ReactNode;
  mobileDescription?: ReactNode;
  mobileFooter?: ReactNode;
  mobileSize?: BottomSheetSize;
  bottomSheet?: boolean;
  align?: AdaptivePopoverAlign;
  matchTriggerWidth?: boolean;
  widthClassName?: string;
  sideOffset?: number;
  id?: string;
  ariaLabel?: string;
  children: ReactNode;
  className?: string;
}

interface FloatingCoords {
  top: number;
  left: number;
  width?: number;
  maxHeight: number;
  placement: AdaptivePopoverPlacement;
}

// ─── Constants & Viewport Hook ────────────────────────────────────────────────

const VIEWPORT_MARGIN = 12;
const DESKTOP_MEDIA_QUERY = "(min-width: 640px)";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

function subscribeDesktopMedia(callback: () => void): () => void {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }
  const mql = window.matchMedia(DESKTOP_MEDIA_QUERY);
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

function getDesktopSnapshot(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return true;
  }
  return window.matchMedia(DESKTOP_MEDIA_QUERY).matches;
}

function getDesktopServerSnapshot(): boolean {
  return true;
}

function useIsDesktop(): boolean {
  return useSyncExternalStore(
    subscribeDesktopMedia,
    getDesktopSnapshot,
    getDesktopServerSnapshot,
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

export function AdaptivePopover({
  triggerRef,
  open,
  onOpenChange,
  mobileTitle,
  mobileDescription,
  mobileFooter,
  mobileSize = "md",
  bottomSheet = true,
  align = "start",
  matchTriggerWidth = false,
  widthClassName,
  sideOffset = 8,
  id,
  ariaLabel,
  children,
  className,
}: AdaptivePopoverProps) {
  const isDesktop = useIsDesktop();
  const { mounted, visible } = useAnimatedMount(
    open && (isDesktop || !bottomSheet),
    150,
  );
  const popoverRef = useRef<HTMLDivElement>(null);

  const [coords, setCoords] = useState<FloatingCoords>({
    top: 0,
    left: 0,
    width: undefined,
    maxHeight: 420,
    placement: "bottom",
  });

  const updatePosition = useCallback(() => {
    const anchor = triggerRef.current;
    if (!anchor || typeof window === "undefined") return;

    const rect = anchor.getBoundingClientRect();
    const viewportW = window.innerWidth || 1024;
    const viewportH = window.innerHeight || 768;

    const measuredWidth =
      matchTriggerWidth && rect.width > 0
        ? rect.width
        : popoverRef.current?.offsetWidth || 320;
    const clampedWidth = Math.min(
      measuredWidth,
      Math.max(200, viewportW - VIEWPORT_MARGIN * 2),
    );
    const measuredHeight = popoverRef.current?.offsetHeight || 280;

    let rawLeft = rect.left;
    if (align === "center") {
      rawLeft = rect.left + rect.width / 2 - clampedWidth / 2;
    } else if (align === "end") {
      rawLeft = rect.right - clampedWidth;
    }

    const left = Math.max(
      VIEWPORT_MARGIN,
      Math.min(rawLeft, viewportW - clampedWidth - VIEWPORT_MARGIN),
    );

    const spaceBelow = viewportH - rect.bottom - VIEWPORT_MARGIN;
    const spaceAbove = rect.top - VIEWPORT_MARGIN;
    const placeAbove =
      spaceBelow < measuredHeight + sideOffset && spaceAbove > spaceBelow;

    const top = placeAbove
      ? Math.max(VIEWPORT_MARGIN, rect.top - measuredHeight - sideOffset)
      : rect.bottom + sideOffset;

    const availableSpace = (placeAbove ? spaceAbove : spaceBelow) - sideOffset;
    const maxHeight = Math.max(180, availableSpace);

    setCoords({
      top,
      left,
      width: matchTriggerWidth && rect.width > 0 ? clampedWidth : undefined,
      maxHeight,
      placement: placeAbove ? "top" : "bottom",
    });
  }, [triggerRef, matchTriggerWidth, align, sideOffset]);

  useIsomorphicLayoutEffect(() => {
    if (!open || (!isDesktop && bottomSheet)) return;

    updatePosition();

    const handleViewportChange = () => updatePosition();
    window.addEventListener("resize", handleViewportChange);
    window.addEventListener("scroll", handleViewportChange, true);

    let observer: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(() => updatePosition());
      if (popoverRef.current) observer.observe(popoverRef.current);
      if (triggerRef.current) observer.observe(triggerRef.current);
    }

    return () => {
      window.removeEventListener("resize", handleViewportChange);
      window.removeEventListener("scroll", handleViewportChange, true);
      observer?.disconnect();
    };
  }, [open, isDesktop, bottomSheet, updatePosition, triggerRef]);

  useEffect(() => {
    if (!open || (!isDesktop && bottomSheet)) return;

    const handleOutsideMouseDown = (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (
        popoverRef.current?.contains(target) ||
        triggerRef.current?.contains(target)
      ) {
        return;
      }
      onOpenChange(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        onOpenChange(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideMouseDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleOutsideMouseDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, isDesktop, bottomSheet, onOpenChange, triggerRef]);

  if (!isDesktop && bottomSheet) {
    return (
      <BottomSheet
        open={open}
        onOpenChange={onOpenChange}
        title={mobileTitle}
        description={mobileDescription}
        footer={mobileFooter}
        size={mobileSize}
        desktopCentered={false}
        ariaLabel={
          ariaLabel ?? (typeof mobileTitle === "string" ? mobileTitle : "Options")
        }
      >
        <div id={id}>{children}</div>
      </BottomSheet>
    );
  }

  if (!mounted || typeof document === "undefined") {
    return null;
  }

  const floatingStyle: CSSProperties = {
    position: "fixed",
    top: coords.top,
    left: coords.left,
    width: coords.width,
    maxHeight: coords.maxHeight,
  };

  return createPortal(
    <div
      ref={popoverRef}
      id={id}
      role="dialog"
      aria-modal="false"
      aria-hidden={!open || undefined}
      aria-label={ariaLabel}
      data-placement={coords.placement}
      style={floatingStyle}
      className={cn(
        "z-50 overflow-y-auto overscroll-contain rounded-xl border border-slate-200 bg-white p-3 text-slate-900 shadow-xl shadow-black/10",
        "dark:border-[#1f2937] dark:bg-[#161b22] dark:text-white dark:shadow-black/30",
        "transition-[opacity,transform] duration-150 ease-out motion-reduce:transition-none",
        coords.placement === "top" ? "origin-bottom" : "origin-top",
        visible
          ? "scale-100 opacity-100"
          : "pointer-events-none scale-95 opacity-0",
        !matchTriggerWidth && (widthClassName ?? "w-80"),
        matchTriggerWidth && widthClassName,
        className,
      )}
    >
      {children}
    </div>,
    document.body,
  );
}
