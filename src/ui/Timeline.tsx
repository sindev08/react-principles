"use client";

import {
  useCallback,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from "react";
import { cn } from "@/shared/utils/cn";

// ─── Types ────────────────────────────────────────────────────────────────────

export type TimelineSize = "sm" | "md" | "lg";
export type TimelineTrackColor = "primary" | "success" | "warning" | "info" | "neutral";

export interface TimelineClip {
  id: string;
  start: number;
  end: number;
  label: string;
}

export interface TimelineTrack {
  id: string;
  label: string;
  color?: TimelineTrackColor;
  clips: TimelineClip[];
}

export interface TimelineProps {
  duration: number;
  currentTime?: number;
  defaultCurrentTime?: number;
  onSeek?: (time: number) => void;
  tracks?: TimelineTrack[];
  zoom?: number;
  onClipClick?: (clip: TimelineClip, trackId: string) => void;
  selectedClipId?: string;
  size?: TimelineSize;
  showRuler?: boolean;
  formatTime?: (seconds: number) => string;
  className?: string;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const TRACK_ROW_HEIGHT: Record<TimelineSize, string> = {
  sm: "h-8",
  md: "h-10",
  lg: "h-12",
};

const TRACK_COLOR_CLASSES: Record<TimelineTrackColor, string> = {
  primary:
    "border-primary/40 bg-primary/15 text-primary hover:bg-primary/25 dark:border-primary/50 dark:bg-primary/20 dark:text-primary",
  success:
    "border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-500/40 dark:bg-emerald-950/50 dark:text-emerald-300",
  warning:
    "border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-500/40 dark:bg-amber-950/50 dark:text-amber-300",
  info:
    "border-sky-300 bg-sky-50 text-sky-800 hover:bg-sky-100 dark:border-sky-500/40 dark:bg-sky-950/50 dark:text-sky-300",
  neutral:
    "border-slate-300 bg-slate-100 text-slate-700 hover:bg-slate-200 dark:border-[#1f2937] dark:bg-[#161b22] dark:text-slate-300",
};

function defaultFormatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
  const safe = Math.floor(seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function getTickInterval(duration: number, zoom: number): number {
  const effective = duration / Math.max(1, zoom);
  if (effective <= 10) return 1;
  if (effective <= 30) return 5;
  if (effective <= 120) return 10;
  if (effective <= 300) return 30;
  return 60;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function Timeline({
  duration,
  currentTime,
  defaultCurrentTime = 0,
  onSeek,
  tracks = [],
  zoom = 1,
  onClipClick,
  selectedClipId,
  size = "md",
  showRuler = true,
  formatTime = defaultFormatTime,
  className,
}: TimelineProps) {
  const safeDuration = duration > 0 ? duration : 1;
  const isControlled = currentTime !== undefined;
  const [internalTime, setInternalTime] = useState(() =>
    Math.min(safeDuration, Math.max(0, defaultCurrentTime)),
  );
  const [isScrubbing, setIsScrubbing] = useState(false);

  const canvasRef = useRef<HTMLDivElement>(null);
  const pointerHandledRef = useRef(false);

  const activeTime = Math.min(
    safeDuration,
    Math.max(0, isControlled ? currentTime : internalTime),
  );
  const playheadPercent = (activeTime / safeDuration) * 100;
  const safeZoom = Math.max(1, zoom);

  const ticks = useMemo(() => {
    const step = getTickInterval(safeDuration, safeZoom);
    const list: number[] = [];
    for (let t = 0; t <= safeDuration; t += step) {
      list.push(Number(t.toFixed(2)));
    }
    const last = list[list.length - 1];
    if (last !== undefined && safeDuration - last > step * 0.35) {
      list.push(safeDuration);
    }
    return list;
  }, [safeDuration, safeZoom]);

  const seekToTime = useCallback(
    (nextTime: number) => {
      const clamped = Math.min(safeDuration, Math.max(0, Number(nextTime.toFixed(2))));
      if (!isControlled) {
        setInternalTime(clamped);
      }
      onSeek?.(clamped);
    },
    [isControlled, onSeek, safeDuration],
  );

  const computeTimeFromClientX = useCallback(
    (clientX: number) => {
      const el = canvasRef.current;
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0) return 0;
      const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
      return ratio * safeDuration;
    },
    [safeDuration],
  );

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (typeof event.button === "number" && event.button !== 0) return;
    pointerHandledRef.current = true;
    setIsScrubbing(true);
    if (typeof event.currentTarget.setPointerCapture === "function") {
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // Ignore in synthetic test environments
      }
    }
    const nextTime = computeTimeFromClientX(event.clientX);
    if (nextTime !== null) {
      seekToTime(nextTime);
    }
  };

  const handleCanvasClick = (event: MouseEvent<HTMLDivElement>) => {
    if (pointerHandledRef.current) {
      pointerHandledRef.current = false;
      return;
    }
    const nextTime = computeTimeFromClientX(event.clientX);
    if (nextTime !== null) {
      seekToTime(nextTime);
    }
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!isScrubbing) return;
    const nextTime = computeTimeFromClientX(event.clientX);
    if (nextTime !== null) {
      seekToTime(nextTime);
    }
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (!isScrubbing) return;
    setIsScrubbing(false);
    if (typeof event.currentTarget.releasePointerCapture === "function") {
      try {
        event.currentTarget.releasePointerCapture(event.pointerId);
      } catch {
        // Ignore in synthetic test environments
      }
    }
  };

  const handlePlayheadKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 5 : 1;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      seekToTime(activeTime - step);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      seekToTime(activeTime + step);
    } else if (event.key === "Home") {
      event.preventDefault();
      seekToTime(0);
    } else if (event.key === "End") {
      event.preventDefault();
      seekToTime(safeDuration);
    }
  };

  return (
    <div
      className={cn(
        "w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs dark:border-[#1f2937] dark:bg-[#161b22]",
        className,
      )}
    >
      {/* Top Status Strip */}
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3.5 py-2 dark:border-[#1f2937] dark:bg-[#0d1117]">
        <div className="flex items-center gap-2">
          <span className="inline-block h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
          <span className="font-mono text-xs font-semibold tabular-nums text-slate-800 dark:text-slate-100">
            {formatTime(activeTime)}
          </span>
          <span className="font-mono text-xs text-slate-400 dark:text-slate-500">
            / {formatTime(safeDuration)}
          </span>
        </div>
        <span className="font-mono text-[11px] font-medium text-slate-500 dark:text-slate-400">
          {tracks.length} {tracks.length === 1 ? "track" : "tracks"} · {Math.round(safeZoom * 100)}%
        </span>
      </div>

      {/* Main Split: Track Labels + Zoomable Canvas */}
      <div className="flex w-full">
        {/* Sticky Track Labels Column */}
        {tracks.length > 0 && (
          <div className="w-28 shrink-0 border-r border-slate-200 bg-slate-50/70 sm:w-36 dark:border-[#1f2937] dark:bg-[#0d1117]/80">
            {showRuler && (
              <div className="flex h-7 items-center border-b border-slate-200 px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:border-[#1f2937] dark:text-slate-500">
                Tracks
              </div>
            )}
            <div className="divide-y divide-slate-100 dark:divide-[#1f2937]">
              {tracks.map((track) => (
                <div
                  key={track.id}
                  className={cn(
                    "flex items-center px-3 text-xs font-medium text-slate-700 dark:text-slate-300",
                    TRACK_ROW_HEIGHT[size],
                  )}
                >
                  <span className="truncate">{track.label}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Scrollable Scrubbing Area */}
        <div className="min-w-0 flex-1 overflow-x-auto">
          <div
            ref={canvasRef}
            data-testid="timeline-canvas"
            role="slider"
            tabIndex={0}
            aria-label="Timeline playhead"
            aria-valuemin={0}
            aria-valuemax={safeDuration}
            aria-valuenow={activeTime}
            aria-valuetext={formatTime(activeTime)}
            onKeyDown={handlePlayheadKeyDown}
            onClick={handleCanvasClick}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{ width: `${safeZoom * 100}%` }}
            className="relative min-w-full cursor-pointer select-none focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/50"
          >
            {/* Time Ruler */}
            {showRuler && (
              <div
                data-testid="timeline-ruler"
                className="relative h-7 border-b border-slate-200 bg-slate-50/50 dark:border-[#1f2937] dark:bg-[#0d1117]/40"
              >
                {ticks.map((tick) => {
                  const leftPercent = (tick / safeDuration) * 100;
                  const isEdgeEnd = leftPercent >= 98;
                  return (
                    <div
                      key={tick}
                      style={{ left: `${leftPercent}%` }}
                      className={cn(
                        "pointer-events-none absolute top-0 flex h-full flex-col justify-between",
                        isEdgeEnd ? "-translate-x-full items-end" : "items-start",
                      )}
                    >
                      <span className="px-1 pt-0.5 font-mono text-[10px] tabular-nums text-slate-400 dark:text-slate-500">
                        {formatTime(tick)}
                      </span>
                      <span className="h-1.5 w-px bg-slate-300 dark:bg-slate-600" />
                    </div>
                  );
                })}
              </div>
            )}

            {/* Tracks & Clips */}
            {tracks.length > 0 ? (
              <div className="divide-y divide-slate-100 bg-white dark:divide-[#1f2937] dark:bg-[#161b22]">
                {tracks.map((track) => {
                  const colorKey = track.color ?? "primary";
                  return (
                    <div
                      key={track.id}
                      className={cn("relative w-full", TRACK_ROW_HEIGHT[size])}
                    >
                      {track.clips.map((clip) => {
                        const start = Math.max(0, Math.min(safeDuration, clip.start));
                        const end = Math.max(start, Math.min(safeDuration, clip.end));
                        const leftPercent = (start / safeDuration) * 100;
                        const widthPercent = Math.max(1, ((end - start) / safeDuration) * 100);
                        const isSelected = selectedClipId === clip.id;

                        return (
                          <button
                            key={clip.id}
                            type="button"
                            onPointerDown={(event) => event.stopPropagation()}
                            onClick={(event) => {
                              event.stopPropagation();
                              onClipClick?.(clip, track.id);
                            }}
                            style={{
                              left: `${leftPercent}%`,
                              width: `${widthPercent}%`,
                            }}
                            title={`${clip.label} (${formatTime(start)} - ${formatTime(end)})`}
                            className={cn(
                              "absolute inset-y-1 flex items-center overflow-hidden rounded-md border px-2 text-left text-[11px] font-semibold transition-all",
                              "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60",
                              TRACK_COLOR_CLASSES[colorKey],
                              isSelected &&
                                "z-10 ring-2 ring-primary ring-offset-1 dark:ring-offset-[#161b22]",
                            )}
                          >
                            <span className="truncate">{clip.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex h-10 items-center justify-center bg-white text-xs text-slate-400 dark:bg-[#161b22] dark:text-slate-500">
                Click or drag to scrub timeline
              </div>
            )}

            {/* Playhead Cursor */}
            <div
              data-testid="timeline-playhead"
              style={{ left: `${playheadPercent}%` }}
              className="pointer-events-none absolute bottom-0 top-0 z-20 -translate-x-1/2"
            >
              <div className="mx-auto h-2.5 w-2.5 rounded-b-sm bg-primary shadow-xs" />
              <div className="mx-auto h-full w-0.5 bg-primary shadow-[0_0_8px_rgba(99,102,241,0.45)]" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
