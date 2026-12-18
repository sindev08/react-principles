"use client";
/* eslint-disable @next/next/no-img-element */

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { cn } from "@/shared/utils/cn";
import { useAnimatedMount } from "@/shared/hooks/useAnimatedMount";

// ─── Types ────────────────────────────────────────────────────────────────────

export type LightboxSize = "sm" | "md" | "lg" | "full";

export interface LightboxImage {
  src: string;
  alt?: string;
  title?: string;
  description?: string;
}

export interface LightboxProps {
  open: boolean;
  onClose: () => void;
  src?: string;
  alt?: string;
  title?: string;
  description?: string;
  images?: LightboxImage[];
  currentIndex?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  size?: LightboxSize;
  showDownload?: boolean;
  showExternalLink?: boolean;
  closeDisabled?: boolean;
  footer?: ReactNode;
  className?: string;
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

const MIN_ZOOM = 0.5;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.25;

const SIZE_CLASSES: Record<LightboxSize, string> = {
  sm: "max-h-[45vh] max-w-[90vw] sm:max-w-md",
  md: "max-h-[60vh] max-w-[92vw] sm:max-w-2xl",
  lg: "max-h-[75vh] max-w-[92vw] sm:max-w-5xl",
  full: "max-h-full max-w-full",
};

const TOOLBAR_BUTTON_CLASS =
  "inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-200 transition-colors " +
  "hover:bg-white/15 hover:text-white focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-white/40 " +
  "disabled:cursor-not-allowed disabled:opacity-40";

// ─── Component ────────────────────────────────────────────────────────────────

export function Lightbox({
  open,
  onClose,
  src,
  alt,
  title,
  description,
  images,
  currentIndex,
  defaultIndex = 0,
  onIndexChange,
  size = "lg",
  showDownload = false,
  showExternalLink = true,
  closeDisabled = false,
  footer,
  className,
}: LightboxProps) {
  const { mounted, visible } = useAnimatedMount(open, 200);
  const containerRef = useRef<HTMLDivElement>(null);
  const baseId = useId();
  const titleId = `${baseId}-title`;
  const descriptionId = `${baseId}-desc`;

  const resolvedImages = useMemo<LightboxImage[]>(() => {
    if (images && images.length > 0) return images;
    if (src) return [{ src, alt, title, description }];
    return [];
  }, [images, src, alt, title, description]);

  const isIndexControlled = currentIndex !== undefined;
  const [internalIndex, setInternalIndex] = useState(defaultIndex);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [wasOpen, setWasOpen] = useState(open);

  const rawIndex = isIndexControlled ? currentIndex : internalIndex;
  const clampedIndex =
    resolvedImages.length > 0
      ? Math.min(Math.max(0, rawIndex), resolvedImages.length - 1)
      : 0;

  const [trackedIndex, setTrackedIndex] = useState(clampedIndex);

  // Reset transform on fresh open
  if (open && !wasOpen) {
    setWasOpen(true);
    setZoom(1);
    setRotation(0);
    if (!isIndexControlled) {
      const nextDefault =
        resolvedImages.length > 0
          ? Math.min(Math.max(0, defaultIndex), resolvedImages.length - 1)
          : 0;
      setInternalIndex(nextDefault);
      setTrackedIndex(nextDefault);
    } else {
      setTrackedIndex(clampedIndex);
    }
  } else if (!open && wasOpen) {
    setWasOpen(false);
  }

  // Reset transform when active gallery slide changes while open
  if (open && trackedIndex !== clampedIndex) {
    setTrackedIndex(clampedIndex);
    setZoom(1);
    setRotation(0);
  }

  // Frozen exit snapshot so closing never flashes empty image/title/footer
  const [frozenSnapshot, setFrozenSnapshot] = useState<{
    items: LightboxImage[];
    index: number;
    title?: string;
    description?: string;
    footer?: ReactNode;
  }>({
    items: resolvedImages,
    index: clampedIndex,
    title,
    description,
    footer,
  });

  if (
    open &&
    (!Object.is(frozenSnapshot.items, resolvedImages) ||
      frozenSnapshot.index !== clampedIndex ||
      !Object.is(frozenSnapshot.title, title) ||
      !Object.is(frozenSnapshot.description, description) ||
      !Object.is(frozenSnapshot.footer, footer))
  ) {
    setFrozenSnapshot({
      items: resolvedImages,
      index: clampedIndex,
      title,
      description,
      footer,
    });
  }

  const activeItems = open ? resolvedImages : frozenSnapshot.items;
  const activeIndex = open ? clampedIndex : frozenSnapshot.index;
  const activeFallbackTitle = open ? title : frozenSnapshot.title;
  const activeFallbackDescription = open ? description : frozenSnapshot.description;
  const activeFooter = open ? footer : frozenSnapshot.footer;

  const currentItem = activeItems[activeIndex];
  const displayTitle = currentItem?.title ?? activeFallbackTitle;
  const displayDescription = currentItem?.description ?? activeFallbackDescription;
  const displayAlt = currentItem?.alt ?? displayTitle ?? "Lightbox preview";
  const hasGallery = activeItems.length > 1;

  const zoomIn = useCallback(() => {
    setZoom((prev) => Math.min(MAX_ZOOM, Number((prev + ZOOM_STEP).toFixed(2))));
  }, []);

  const zoomOut = useCallback(() => {
    setZoom((prev) => Math.max(MIN_ZOOM, Number((prev - ZOOM_STEP).toFixed(2))));
  }, []);

  const rotateClockwise = useCallback(() => {
    setRotation((prev) => (prev + 90) % 360);
  }, []);

  const resetTransform = useCallback(() => {
    setZoom(1);
    setRotation(0);
  }, []);

  const selectIndex = useCallback(
    (nextIndex: number) => {
      if (activeItems.length <= 1) return;
      const wrapped = ((nextIndex % activeItems.length) + activeItems.length) % activeItems.length;
      if (!isIndexControlled) {
        setInternalIndex(wrapped);
      }
      setZoom(1);
      setRotation(0);
      onIndexChange?.(wrapped);
    },
    [activeItems.length, isIndexControlled, onIndexChange],
  );

  const goPrev = useCallback(() => {
    selectIndex(activeIndex - 1);
  }, [activeIndex, selectIndex]);

  const goNext = useCallback(() => {
    selectIndex(activeIndex + 1);
  }, [activeIndex, selectIndex]);

  // Ref-counted body scroll lock
  useEffect(() => {
    if (!open) return;
    acquireBodyScrollLock();
    return () => {
      releaseBodyScrollLock();
    };
  }, [open]);

  // Keyboard shortcuts & focus trap
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (!closeDisabled) {
          event.preventDefault();
          event.stopPropagation();
          onClose();
        }
        return;
      }

      if (!event.metaKey && !event.ctrlKey && !event.altKey) {
        if (event.key === "+" || event.key === "=") {
          event.preventDefault();
          zoomIn();
          return;
        }
        if (event.key === "-" || event.key === "_") {
          event.preventDefault();
          zoomOut();
          return;
        }
        if (event.key === "r" || event.key === "R") {
          event.preventDefault();
          rotateClockwise();
          return;
        }
        if (event.key === "0") {
          event.preventDefault();
          resetTransform();
          return;
        }
        if (event.key === "ArrowLeft" && hasGallery) {
          event.preventDefault();
          goPrev();
          return;
        }
        if (event.key === "ArrowRight" && hasGallery) {
          event.preventDefault();
          goNext();
          return;
        }
      }

      if (event.key === "Tab" && containerRef.current) {
        const focusable = containerRef.current.querySelectorAll<HTMLElement>(
          'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])',
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement;
        const isInside = active ? containerRef.current.contains(active) : false;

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
  }, [
    open,
    closeDisabled,
    onClose,
    zoomIn,
    zoomOut,
    rotateClockwise,
    resetTransform,
    hasGallery,
    goPrev,
    goNext,
  ]);

  if (!mounted || typeof document === "undefined") return null;

  const isDefaultTransform = zoom === 1 && rotation === 0;

  return createPortal(
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-hidden={!open || undefined}
      aria-labelledby={displayTitle ? titleId : undefined}
      aria-describedby={displayDescription ? descriptionId : undefined}
      aria-label={!displayTitle ? displayAlt : undefined}
      className={cn(
        "fixed inset-0 z-50 flex flex-col select-none",
        !open && "pointer-events-none",
        className,
      )}
    >
      {/* Backdrop */}
      <div
        aria-hidden="true"
        className={cn(
          "absolute inset-0 bg-slate-950/90 backdrop-blur-md transition-opacity duration-200",
          visible ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />

      {/* Top Glass Toolbar */}
      <div
        onClick={(event) => event.stopPropagation()}
        className={cn(
          "relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-slate-950/75 px-4 py-3 text-white backdrop-blur-md transition-opacity duration-200",
          visible ? "opacity-100" : "opacity-0",
        )}
      >
        <div className="flex min-w-0 items-center gap-3">
          {hasGallery && (
            <span className="shrink-0 rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 font-mono text-xs font-medium text-slate-200">
              {activeIndex + 1} / {activeItems.length}
            </span>
          )}
          <div className="min-w-0">
            {displayTitle && (
              <h2 id={titleId} className="truncate text-sm font-semibold text-white">
                {displayTitle}
              </h2>
            )}
            {displayDescription && (
              <p id={descriptionId} className="truncate text-xs text-slate-300">
                {displayDescription}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={zoomOut}
            disabled={zoom <= MIN_ZOOM}
            aria-label="Zoom out"
            className={TOOLBAR_BUTTON_CLASS}
          >
            <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M3.5 8h9" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
            </svg>
          </button>

          <span
            aria-live="polite"
            className="min-w-[3.25rem] text-center font-mono text-xs font-medium text-slate-200"
          >
            {Math.round(zoom * 100)}%
          </span>

          <button
            type="button"
            onClick={zoomIn}
            disabled={zoom >= MAX_ZOOM}
            aria-label="Zoom in"
            className={TOOLBAR_BUTTON_CLASS}
          >
            <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M8 3.5v9M3.5 8h9"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            </svg>
          </button>

          <div className="mx-1 h-4 w-px bg-white/15" aria-hidden="true" />

          <button
            type="button"
            onClick={rotateClockwise}
            aria-label="Rotate 90 degrees"
            className={TOOLBAR_BUTTON_CLASS}
          >
            <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M13 8a5 5 0 1 1-1.46-3.54L13 6M13 2.75V6H9.75"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          <button
            type="button"
            onClick={resetTransform}
            disabled={isDefaultTransform}
            aria-label="Reset view"
            className={cn(
              "inline-flex h-8 items-center justify-center rounded-lg px-2.5 text-xs font-medium text-slate-200 transition-colors",
              "hover:bg-white/15 hover:text-white focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-white/40",
              "disabled:cursor-not-allowed disabled:opacity-40",
            )}
          >
            Reset
          </button>

          {(showDownload || showExternalLink) && currentItem?.src && (
            <div className="mx-1 h-4 w-px bg-white/15" aria-hidden="true" />
          )}

          {showDownload && currentItem?.src && (
            <a
              href={currentItem.src}
              download
              aria-label="Download image"
              className={TOOLBAR_BUTTON_CLASS}
            >
              <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M8 2.5v7.5m0 0L5 7m3 3 3-3M3 13h10"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
          )}

          {showExternalLink && currentItem?.src && (
            <a
              href={currentItem.src}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open image in new tab"
              className={TOOLBAR_BUTTON_CLASS}
            >
              <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M9.5 3H13v3.5M13 3 7.5 8.5M6.5 4H4a1 1 0 0 0-1 1v7a1 1 0 0 0 1 1h7a1 1 0 0 0 1-1V9.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
          )}

          <div className="mx-1 h-4 w-px bg-white/15" aria-hidden="true" />

          <button
            type="button"
            disabled={closeDisabled}
            onClick={() => {
              if (!closeDisabled) onClose();
            }}
            aria-label="Close lightbox"
            className={TOOLBAR_BUTTON_CLASS}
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
        </div>
      </div>

      {/* Main Stage (click empty backdrop area to dismiss) */}
      <div
        data-testid="lightbox-stage"
        onClick={() => {
          if (!closeDisabled) onClose();
        }}
        className={cn(
          "relative z-10 flex flex-1 items-center justify-center overflow-auto p-4 transition-all duration-200 sm:p-8",
          visible ? "scale-100 opacity-100" : "scale-95 opacity-0",
        )}
      >
        {hasGallery && (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              goPrev();
            }}
            aria-label="Previous image"
            className={cn(
              "absolute left-3 top-1/2 z-20 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full",
              "border border-white/15 bg-slate-900/75 text-white shadow-lg backdrop-blur-md transition-colors",
              "hover:bg-slate-800 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-white/40 sm:left-5",
            )}
          >
            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path
                d="M12.5 15 7.5 10l5-5"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        )}

        {currentItem?.src ? (
          <img
            src={currentItem.src}
            alt={displayAlt}
            draggable={false}
            onClick={(event) => event.stopPropagation()}
            onDoubleClick={(event) => {
              event.stopPropagation();
              setZoom((prev) => (prev === 1 ? 2 : 1));
            }}
            style={{
              transform: `scale(${zoom}) rotate(${rotation}deg)`,
            }}
            className={cn(
              "rounded-lg object-contain shadow-2xl shadow-black/50",
              "transition-transform duration-200 ease-out motion-reduce:transition-none",
              SIZE_CLASSES[size],
              zoom > 1 ? "cursor-zoom-out" : "cursor-zoom-in",
            )}
          />
        ) : (
          <p className="text-sm text-slate-400">No image available</p>
        )}

        {hasGallery && (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              goNext();
            }}
            aria-label="Next image"
            className={cn(
              "absolute right-3 top-1/2 z-20 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full",
              "border border-white/15 bg-slate-900/75 text-white shadow-lg backdrop-blur-md transition-colors",
              "hover:bg-slate-800 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-white/40 sm:right-5",
            )}
          >
            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path
                d="m7.5 15 5-5-5-5"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        )}
      </div>

      {/* Optional Footer Slot */}
      {activeFooter !== undefined && (
        <div
          onClick={(event) => event.stopPropagation()}
          className={cn(
            "relative z-10 border-t border-white/10 bg-slate-950/75 px-4 py-3 text-white backdrop-blur-md transition-opacity duration-200",
            visible ? "opacity-100" : "opacity-0",
          )}
        >
          {activeFooter}
        </div>
      )}
    </div>,
    document.body,
  );
}
