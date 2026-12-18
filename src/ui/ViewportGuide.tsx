"use client";

import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@/shared/utils/cn";

// ─── Types ────────────────────────────────────────────────────────────────────

export type ViewportAspectRatio = "9/16" | "16/9" | "4/5" | "1/1";
export type ViewportGridColor = "light" | "dark" | "primary";
export type ViewportGuideSize = "sm" | "md" | "lg";

export interface ViewportGuideProps {
  aspectRatio?: ViewportAspectRatio;
  showGrid?: boolean;
  showSafeZones?: boolean;
  safeZoneLabels?: boolean;
  zoom?: number;
  gridColor?: ViewportGridColor;
  size?: ViewportGuideSize;
  children?: ReactNode;
  toolbar?: boolean;
  onShowGridChange?: (show: boolean) => void;
  onShowSafeZonesChange?: (show: boolean) => void;
  className?: string;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const ASPECT_CLASSES: Record<ViewportAspectRatio, string> = {
  "9/16": "aspect-[9/16]",
  "16/9": "aspect-video",
  "4/5": "aspect-[4/5]",
  "1/1": "aspect-square",
};

const SIZE_CLASSES: Record<ViewportGuideSize, string> = {
  sm: "max-w-[240px]",
  md: "max-w-[340px]",
  lg: "max-w-[480px]",
};

const LANDSCAPE_SIZE_CLASSES: Record<ViewportGuideSize, string> = {
  sm: "max-w-sm",
  md: "max-w-lg",
  lg: "max-w-2xl",
};

const GRID_LINE_CLASSES: Record<ViewportGridColor, string> = {
  light: "border-white/50",
  dark: "border-slate-900/50",
  primary: "border-primary/60",
};

const CROSSHAIR_CLASSES: Record<ViewportGridColor, string> = {
  light: "bg-white/75 border-white/80",
  dark: "bg-slate-900/75 border-slate-900/80",
  primary: "bg-primary/80 border-primary",
};

// ─── Component ────────────────────────────────────────────────────────────────

export function ViewportGuide({
  aspectRatio = "9/16",
  showGrid = true,
  showSafeZones = false,
  safeZoneLabels = true,
  zoom = 1,
  gridColor = "primary",
  size = "md",
  children,
  toolbar = false,
  onShowGridChange,
  onShowSafeZonesChange,
  className,
}: ViewportGuideProps) {
  const [gridVisible, setGridVisible] = useState(showGrid);
  const [safeZonesVisible, setSafeZonesVisible] = useState(showSafeZones);

  useEffect(() => {
    setGridVisible(showGrid);
  }, [showGrid]);

  useEffect(() => {
    setSafeZonesVisible(showSafeZones);
  }, [showSafeZones]);

  const toggleGrid = () => {
    const next = !gridVisible;
    setGridVisible(next);
    onShowGridChange?.(next);
  };

  const toggleSafeZones = () => {
    const next = !safeZonesVisible;
    setSafeZonesVisible(next);
    onShowSafeZonesChange?.(next);
  };

  const widthClass =
    aspectRatio === "16/9" ? LANDSCAPE_SIZE_CLASSES[size] : SIZE_CLASSES[size];
  const lineClass = GRID_LINE_CLASSES[gridColor];
  const crosshairClass = CROSSHAIR_CLASSES[gridColor];
  const isVerticalSocial = aspectRatio === "9/16" || aspectRatio === "4/5";

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 shadow-sm",
        "dark:border-[#1f2937] dark:bg-[#0d1117]",
        ASPECT_CLASSES[aspectRatio],
        widthClass,
        className,
      )}
    >
      {/* Zoomable Stage Content */}
      <div
        data-testid="viewport-stage"
        style={zoom !== 1 ? { transform: `scale(${zoom})` } : undefined}
        className="relative h-full w-full transition-transform duration-200 ease-out"
      >
        {children ?? (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-900 to-slate-950 text-xs font-mono text-slate-400">
            {aspectRatio} Canvas
          </div>
        )}
      </div>

      {/* Rule of Thirds & Center Crosshair Overlay */}
      {gridVisible && (
        <div
          data-testid="viewport-grid-overlay"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 select-none"
        >
          <div
            className={cn(
              "absolute bottom-0 top-0 left-[33.33%] w-px border-r border-dashed",
              lineClass,
            )}
          />
          <div
            className={cn(
              "absolute bottom-0 top-0 left-[66.66%] w-px border-r border-dashed",
              lineClass,
            )}
          />
          <div
            className={cn(
              "absolute left-0 right-0 top-[33.33%] h-px border-b border-dashed",
              lineClass,
            )}
          />
          <div
            className={cn(
              "absolute left-0 right-0 top-[66.66%] h-px border-b border-dashed",
              lineClass,
            )}
          />

          {/* Center Crosshair */}
          <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center">
            <div className={cn("h-px w-5", crosshairClass)} />
            <div className={cn("absolute h-5 w-px", crosshairClass)} />
            <div className={cn("absolute h-2 w-2 rounded-full border bg-transparent", crosshairClass)} />
          </div>
        </div>
      )}

      {/* Safe Zone Overlay */}
      {safeZonesVisible && (
        <div
          data-testid="viewport-safe-zones"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 select-none"
        >
          {isVerticalSocial ? (
            <>
              {/* Top Header Safe Margin */}
              <div className="absolute inset-x-0 top-0 flex h-[11.5%] items-start justify-between border-b border-dashed border-rose-400/70 bg-rose-500/15 p-2">
                {safeZoneLabels && (
                  <span className="rounded bg-slate-950/80 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-rose-300">
                    Top Safe Margin
                  </span>
                )}
              </div>

              {/* Right Action Rail Margin */}
              <div className="absolute bottom-[16.5%] right-0 top-[35%] flex w-[13%] items-center justify-center border-l border-dashed border-amber-400/70 bg-amber-500/15">
                {safeZoneLabels && (
                  <span className="-rotate-90 whitespace-nowrap rounded bg-slate-950/80 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-amber-300">
                    Action Rail
                  </span>
                )}
              </div>

              {/* Bottom Caption & Controls Safe Margin */}
              <div className="absolute inset-x-0 bottom-0 flex h-[16.5%] items-end justify-between border-t border-dashed border-rose-400/70 bg-rose-500/15 p-2">
                {safeZoneLabels && (
                  <span className="rounded bg-slate-950/80 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-rose-300">
                    Bottom Safe Margin
                  </span>
                )}
              </div>
            </>
          ) : (
            <div className="absolute inset-[7%] rounded-lg border border-dashed border-emerald-400/70 bg-emerald-500/5">
              {safeZoneLabels && (
                <span className="absolute left-2 top-2 rounded bg-slate-950/80 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-emerald-300">
                  Title-Safe Area
                </span>
              )}
            </div>
          )}
        </div>
      )}

      {/* Optional Compact Overlay Toolbar */}
      {toolbar && (
        <div className="absolute right-2.5 top-2.5 z-30 flex items-center gap-1.5 rounded-full border border-white/15 bg-slate-950/80 p-1 backdrop-blur-md">
          <button
            type="button"
            onClick={toggleGrid}
            aria-pressed={gridVisible}
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors",
              "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60",
              gridVisible
                ? "bg-primary text-white"
                : "text-slate-300 hover:bg-white/10 hover:text-white",
            )}
          >
            <svg className="h-3 w-3" viewBox="0 0 12 12" fill="none" aria-hidden="true">
              <path
                d="M4.25 1.5v9M7.75 1.5v9M1.5 4.25h9M1.5 7.75h9"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeLinecap="round"
              />
            </svg>
            <span>Grid</span>
          </button>

          <button
            type="button"
            onClick={toggleSafeZones}
            aria-pressed={safeZonesVisible}
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors",
              "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60",
              safeZonesVisible
                ? "bg-primary text-white"
                : "text-slate-300 hover:bg-white/10 hover:text-white",
            )}
          >
            <svg className="h-3 w-3" viewBox="0 0 12 12" fill="none" aria-hidden="true">
              <rect
                x="1.5"
                y="1.5"
                width="9"
                height="9"
                rx="1.5"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeDasharray="2 1.5"
              />
            </svg>
            <span>Safe Zones</span>
          </button>
        </div>
      )}
    </div>
  );
}
