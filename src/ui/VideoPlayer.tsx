"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "@/shared/utils/cn";

// ─── Types ────────────────────────────────────────────────────────────────────

export type VideoPlayerAspectRatio = "16/9" | "9/16" | "1/1" | "4/5" | "auto";
export type VideoPlayerSize = "sm" | "md" | "lg";

export interface VideoPlayerProps {
  src: string;
  poster?: string;
  title?: string;
  badge?: ReactNode;
  aspectRatio?: VideoPlayerAspectRatio;
  size?: VideoPlayerSize;
  autoPlay?: boolean;
  loop?: boolean;
  muted?: boolean;
  controls?: boolean;
  allowFullscreen?: boolean;
  onPlay?: () => void;
  onPause?: () => void;
  onEnded?: () => void;
  onTimeUpdate?: (time: number, duration: number) => void;
  className?: string;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const ASPECT_RATIO_CLASSES: Record<VideoPlayerAspectRatio, string> = {
  "16/9": "aspect-video",
  "9/16": "aspect-[9/16]",
  "1/1": "aspect-square",
  "4/5": "aspect-[4/5]",
  auto: "aspect-auto",
};

const SIZE_CLASSES: Record<VideoPlayerSize, string> = {
  sm: "max-w-sm",
  md: "max-w-xl",
  lg: "max-w-3xl",
};

const CONTROL_BUTTON_CLASS =
  "inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-200 transition-colors " +
  "hover:bg-white/15 hover:text-white focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/60 " +
  "disabled:cursor-not-allowed disabled:opacity-40";

function formatMediaTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
  const safe = Math.floor(seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function safePlay(video: HTMLVideoElement | null): void {
  if (!video) return;
  void Promise.resolve(video.play()).catch(() => {});
}

// ─── Component ────────────────────────────────────────────────────────────────

export function VideoPlayer({
  src,
  poster,
  title,
  badge,
  aspectRatio = "16/9",
  size = "md",
  autoPlay = false,
  loop = false,
  muted = false,
  controls = true,
  allowFullscreen = true,
  onPlay,
  onPause,
  onEnded,
  onTimeUpdate,
  className,
}: VideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [isMuted, setIsMuted] = useState(muted);
  const [volume, setVolume] = useState(muted ? 0 : 1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Sync muted prop changes
  useEffect(() => {
    setIsMuted(muted);
    if (videoRef.current) {
      videoRef.current.muted = muted;
    }
  }, [muted]);

  // Reset playback counters when source changes
  useEffect(() => {
    setCurrentTime(0);
    setDuration(0);
    setIsPlaying(autoPlay);
    if (autoPlay) {
      safePlay(videoRef.current);
    }
  }, [src, autoPlay]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === containerRef.current);
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      safePlay(video);
      setIsPlaying(true);
      onPlay?.();
    } else {
      video.pause();
      setIsPlaying(false);
      onPause?.();
    }
  }, [onPlay, onPause]);

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);

    if (video) {
      video.muted = nextMuted;
      if (!nextMuted && video.volume === 0) {
        video.volume = 0.8;
        setVolume(0.8);
      }
    } else if (!nextMuted && volume === 0) {
      setVolume(0.8);
    }
  }, [isMuted, volume]);

  const toggleFullscreen = useCallback(() => {
    const el = containerRef.current;
    if (!el || !allowFullscreen) return;

    if (document.fullscreenElement !== el) {
      if (typeof el.requestFullscreen === "function") {
        void Promise.resolve(el.requestFullscreen()).catch(() => {});
      }
    } else if (typeof document.exitFullscreen === "function") {
      void Promise.resolve(document.exitFullscreen()).catch(() => {});
    }
  }, [allowFullscreen]);

  const handleSeek = (event: ChangeEvent<HTMLInputElement>) => {
    const nextTime = Number.parseFloat(event.target.value);
    if (!Number.isFinite(nextTime)) return;
    setCurrentTime(nextTime);
    if (videoRef.current) {
      videoRef.current.currentTime = nextTime;
    }
    onTimeUpdate?.(nextTime, duration);
  };

  const handleVolumeChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextVol = Number.parseFloat(event.target.value);
    if (!Number.isFinite(nextVol)) return;
    setVolume(nextVol);
    const nextMuted = nextVol === 0;
    setIsMuted(nextMuted);
    if (videoRef.current) {
      videoRef.current.volume = nextVol;
      videoRef.current.muted = nextMuted;
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement | null;
    if (target?.tagName === "INPUT") return;

    if (event.key === " " || event.key === "k" || event.key === "K") {
      event.preventDefault();
      togglePlay();
    } else if (event.key === "m" || event.key === "M") {
      event.preventDefault();
      toggleMute();
    } else if ((event.key === "f" || event.key === "F") && allowFullscreen) {
      event.preventDefault();
      toggleFullscreen();
    } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      const delta = event.key === "ArrowLeft" ? -5 : 5;
      const maxTime = duration > 0 ? duration : currentTime + 5;
      const nextTime = Math.min(maxTime, Math.max(0, currentTime + delta));
      setCurrentTime(nextTime);
      if (videoRef.current) {
        videoRef.current.currentTime = nextTime;
      }
      onTimeUpdate?.(nextTime, duration);
    }
  };

  const progressPercent = duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      role="region"
      aria-label={title ? `Video player: ${title}` : "Video player"}
      onKeyDown={handleKeyDown}
      className={cn(
        "group relative w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 text-white shadow-sm",
        "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/50",
        "dark:border-[#1f2937] dark:bg-[#0d1117]",
        ASPECT_RATIO_CLASSES[aspectRatio],
        aspectRatio === "9/16" ? "max-w-xs" : SIZE_CLASSES[size],
        className,
      )}
    >
      {/* Video Element */}
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        autoPlay={autoPlay}
        loop={loop}
        muted={isMuted}
        playsInline
        onClick={togglePlay}
        onLoadedMetadata={(event) => {
          const el = event.currentTarget;
          const nextDuration = Number.isFinite(el.duration) ? el.duration : 0;
          setDuration(nextDuration);
        }}
        onTimeUpdate={(event) => {
          const el = event.currentTarget;
          const nextTime = Number.isFinite(el.currentTime) ? el.currentTime : 0;
          const nextDuration = Number.isFinite(el.duration) ? el.duration : duration;
          setCurrentTime(nextTime);
          if (nextDuration > 0 && nextDuration !== duration) {
            setDuration(nextDuration);
          }
          onTimeUpdate?.(nextTime, nextDuration);
        }}
        onPlay={() => {
          setIsPlaying(true);
        }}
        onPause={() => {
          setIsPlaying(false);
        }}
        onEnded={() => {
          setIsPlaying(false);
          onEnded?.();
        }}
        className="h-full w-full cursor-pointer object-contain bg-slate-950 dark:bg-[#0d1117]"
      />

      {/* Optional Top Title & Badge Overlay */}
      {(title || badge) && (
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-3 bg-gradient-to-b from-slate-950/80 via-slate-950/40 to-transparent px-4 py-3">
          <div className="min-w-0">
            {title && (
              <p className="truncate text-sm font-semibold text-white drop-shadow-xs">{title}</p>
            )}
          </div>
          {badge && <div className="pointer-events-auto shrink-0">{badge}</div>}
        </div>
      )}

      {/* Center Play Overlay when Paused / Unstarted */}
      {!isPlaying && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-slate-950/25 transition-opacity">
          <button
            type="button"
            onClick={togglePlay}
            aria-label="Play video"
            className={cn(
              "pointer-events-auto inline-flex items-center justify-center rounded-full",
              "border border-white/25 bg-primary/95 text-white shadow-lg shadow-primary/30 backdrop-blur-md",
              "transition-transform duration-150 hover:scale-105 hover:bg-primary",
              "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-white/60",
              size === "sm" ? "h-11 w-11" : size === "lg" ? "h-16 w-16" : "h-14 w-14",
            )}
          >
            <svg
              className={cn(
                "translate-x-0.5",
                size === "sm" ? "h-5 w-5" : size === "lg" ? "h-7 w-7" : "h-6 w-6",
              )}
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l10.86-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14Z" />
            </svg>
          </button>
        </div>
      )}

      {/* Custom Bottom Control Bar */}
      {controls && (
        <div
          onClick={(event) => event.stopPropagation()}
          className={cn(
            "absolute inset-x-0 bottom-0 z-20 flex flex-col gap-2",
            "bg-gradient-to-t from-slate-950/95 via-slate-950/75 to-transparent px-3.5 pb-3 pt-6",
          )}
        >
          {/* Scrubber Bar */}
          <div className="relative flex items-center">
            <div className="pointer-events-none absolute inset-x-0 h-1.5 overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full rounded-full bg-primary transition-[width] duration-75"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <input
              type="range"
              min={0}
              max={duration > 0 ? duration : 100}
              step={0.1}
              value={duration > 0 ? Math.min(duration, currentTime) : 0}
              onChange={handleSeek}
              aria-label="Seek video"
              className="relative z-10 h-3 w-full cursor-pointer appearance-none bg-transparent accent-primary"
            />
          </div>

          {/* Controls Row */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? "Pause video" : "Play video"}
                className={CONTROL_BUTTON_CLASS}
              >
                {isPlaying ? (
                  <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <rect x="4.5" y="3.5" width="3.5" height="13" rx="1" />
                    <rect x="12" y="3.5" width="3.5" height="13" rx="1" />
                  </svg>
                ) : (
                  <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path d="M6 4.25v11.5a.75.75 0 0 0 1.15.63l9-5.75a.75.75 0 0 0 0-1.26l-9-5.75A.75.75 0 0 0 6 4.25Z" />
                  </svg>
                )}
              </button>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={isMuted || volume === 0 ? "Unmute video" : "Mute video"}
                  className={CONTROL_BUTTON_CLASS}
                >
                  {isMuted || volume === 0 ? (
                    <svg className="h-4 w-4 text-rose-400" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                      <path
                        d="M3.5 7.5H6.5L11 3.75v12.5L6.5 12.5H3.5a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1Z"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinejoin="round"
                      />
                      <path
                        d="m14 7.5 3.5 5m0-5-3.5 5"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                      />
                    </svg>
                  ) : (
                    <svg className="h-4 w-4 text-primary" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                      <path
                        d="M3.5 7.5H6.5L11 3.75v12.5L6.5 12.5H3.5a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1Z"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M14 7a4.5 4.5 0 0 1 0 6m2.25-8.25a7.5 7.5 0 0 1 0 10.5"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                      />
                    </svg>
                  )}
                </button>

                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={isMuted ? 0 : volume}
                  onChange={handleVolumeChange}
                  aria-label="Volume"
                  className="hidden h-1 w-14 cursor-pointer appearance-none rounded-full bg-white/25 accent-primary sm:block"
                />
              </div>

              <span className="ml-1 font-mono text-[11px] font-medium tabular-nums text-slate-200">
                {formatMediaTime(currentTime)} / {formatMediaTime(duration)}
              </span>
            </div>

            {allowFullscreen && (
              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
                className={CONTROL_BUTTON_CLASS}
              >
                {isFullscreen ? (
                  <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    <path
                      d="M7.5 3.5v4h-4M12.5 3.5v4h4M7.5 16.5v-4h-4M12.5 16.5v-4h4"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ) : (
                  <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    <path
                      d="M3.5 7.5v-4h4M16.5 7.5v-4h-4M3.5 12.5v4h4M16.5 12.5v4h-4"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
