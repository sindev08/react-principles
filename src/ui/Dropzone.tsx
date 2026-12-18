"use client";
/* eslint-disable @next/next/no-img-element */

import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type DragEvent,
  type HTMLAttributes,
  type KeyboardEvent,
} from "react";
import { cn } from "@/shared/utils/cn";

// ─── Types ────────────────────────────────────────────────────────────────────

export type DropzoneSize = "sm" | "md" | "lg";

export interface DropzoneProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "onError"> {
  label?: string;
  description?: string;
  hint?: string;
  error?: string;
  size?: DropzoneSize;
  accept?: string;
  maxSizeBytes?: number;
  multiple?: boolean;
  disabled?: boolean;
  isUploading?: boolean;
  progress?: number;
  previewUrl?: string | null;
  value?: File[];
  onFilesSelect?: (files: File[]) => void;
  onRemove?: () => void;
  onError?: (message: string) => void;
  compact?: boolean;
}

const SIZE_CLASSES: Record<
  DropzoneSize,
  {
    verticalPadding: string;
    compactPadding: string;
    iconWrap: string;
    icon: string;
    title: string;
    meta: string;
    preview: string;
    cardPadding: string;
  }
> = {
  sm: {
    verticalPadding: "px-4 py-4",
    compactPadding: "px-3.5 py-2.5",
    iconWrap: "h-9 w-9",
    icon: "h-4 w-4",
    title: "text-xs",
    meta: "text-[11px]",
    preview: "h-28",
    cardPadding: "p-3",
  },
  md: {
    verticalPadding: "px-5 py-8",
    compactPadding: "px-4 py-3.5",
    iconWrap: "h-11 w-11",
    icon: "h-5 w-5",
    title: "text-sm",
    meta: "text-xs",
    preview: "h-44",
    cardPadding: "p-3.5",
  },
  lg: {
    verticalPadding: "px-6 py-12",
    compactPadding: "px-5 py-5",
    iconWrap: "h-14 w-14",
    icon: "h-6 w-6",
    title: "text-base",
    meta: "text-sm",
    preview: "h-60",
    cardPadding: "p-4",
  },
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1).replace(/\.0$/, "")} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(/\.0$/, "")} MB`;
}

function matchesAcceptToken(file: File, token: string): boolean {
  const normalized = token.trim().toLowerCase();
  if (!normalized) return true;

  const fileType = file.type.toLowerCase();
  const fileName = file.name.toLowerCase();

  if (normalized.startsWith(".")) {
    return fileName.endsWith(normalized);
  }
  if (normalized.endsWith("/*")) {
    const baseMime = normalized.slice(0, -1); // e.g. "image/"
    return fileType.startsWith(baseMime);
  }
  return fileType === normalized;
}

function isFileAccepted(file: File, accept?: string): boolean {
  if (!accept?.trim()) return true;
  const tokens = accept.split(",");
  return tokens.some((token) => matchesAcceptToken(file, token));
}

// ─── Component ────────────────────────────────────────────────────────────────

export const Dropzone = forwardRef<HTMLDivElement, DropzoneProps>(
  function DropzoneRoot(
    {
      label,
      description,
      hint,
      error,
      size,
      accept,
      maxSizeBytes,
      multiple = false,
      disabled = false,
      isUploading = false,
      progress,
      previewUrl,
      value,
      onFilesSelect,
      onRemove,
      onError,
      compact = false,
      className,
      id,
      ...props
    },
    ref,
  ) {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const fileInputRef = useRef<HTMLInputElement>(null);
    const objectUrlRef = useRef<string | null>(null);

    const [isDragging, setIsDragging] = useState(false);
    const [internalFiles, setInternalFiles] = useState<File[]>([]);
    const [localObjectUrl, setLocalObjectUrl] = useState<string | null>(null);
    const [internalError, setInternalError] = useState<string | null>(null);

    const revokeCurrentObjectUrl = useCallback(() => {
      if (
        objectUrlRef.current &&
        typeof URL !== "undefined" &&
        typeof URL.revokeObjectURL === "function"
      ) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
      objectUrlRef.current = null;
    }, []);

    useEffect(() => {
      return () => {
        revokeCurrentObjectUrl();
      };
    }, [revokeCurrentObjectUrl]);

    const processIncomingFiles = useCallback(
      (rawFiles: File[]) => {
        if (disabled || isUploading || rawFiles.length === 0) return;

        const candidates = multiple ? rawFiles : rawFiles.slice(0, 1);

        for (const file of candidates) {
          if (!isFileAccepted(file, accept)) {
            const msg = `File "${file.name}" is not an accepted format (${accept}).`;
            setInternalError(msg);
            onError?.(msg);
            return;
          }
          if (maxSizeBytes !== undefined && file.size > maxSizeBytes) {
            const msg = `File "${file.name}" exceeds the ${formatFileSize(maxSizeBytes)} size limit.`;
            setInternalError(msg);
            onError?.(msg);
            return;
          }
        }

        setInternalError(null);
        setInternalFiles(candidates);

        const firstFile = candidates[0];
        if (
          previewUrl === undefined &&
          firstFile?.type.startsWith("image/") &&
          typeof URL !== "undefined" &&
          typeof URL.createObjectURL === "function"
        ) {
          revokeCurrentObjectUrl();
          const nextUrl = URL.createObjectURL(firstFile);
          objectUrlRef.current = nextUrl;
          setLocalObjectUrl(nextUrl);
        } else if (previewUrl === undefined) {
          revokeCurrentObjectUrl();
          setLocalObjectUrl(null);
        }

        onFilesSelect?.(candidates);
      },
      [
        disabled,
        isUploading,
        multiple,
        accept,
        maxSizeBytes,
        previewUrl,
        onError,
        onFilesSelect,
        revokeCurrentObjectUrl,
      ],
    );

    const openFileDialog = useCallback(() => {
      if (disabled || isUploading) return;
      fileInputRef.current?.click();
    }, [disabled, isUploading]);

    const handleRemove = useCallback(() => {
      if (disabled || isUploading) return;
      revokeCurrentObjectUrl();
      setLocalObjectUrl(null);
      setInternalFiles([]);
      setInternalError(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      onRemove?.();
    }, [disabled, isUploading, revokeCurrentObjectUrl, onRemove]);

    const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      event.stopPropagation();
      if (!disabled && !isUploading) {
        setIsDragging(true);
      }
    };

    const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      event.stopPropagation();
      const related = event.relatedTarget as Node | null;
      if (!related || !event.currentTarget.contains(related)) {
        setIsDragging(false);
      }
    };

    const handleDrop = (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      event.stopPropagation();
      setIsDragging(false);
      if (disabled || isUploading) return;
      const dropped = Array.from(event.dataTransfer.files);
      processIncomingFiles(dropped);
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
      if (disabled || isUploading) return;
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openFileDialog();
      }
    };

    const effectiveSize: DropzoneSize = size ?? (compact ? "sm" : "md");
    const sz = SIZE_CLASSES[effectiveSize];
    const activeFiles = value ?? internalFiles;
    const activePreviewUrl =
      previewUrl !== undefined ? previewUrl : localObjectUrl;
    const hasSelection = Boolean(activePreviewUrl) || activeFiles.length > 0;
    const activeError = error ?? internalError;
    const clampedProgress =
      progress !== undefined
        ? Math.min(100, Math.max(0, Math.round(progress)))
        : undefined;

    return (
      <div
        ref={ref}
        className={cn("flex flex-col gap-1.5", className)}
        {...props}
      >
        {label && (
          <label
            htmlFor={inputId}
            className={cn(
              "text-sm font-medium text-slate-700 dark:text-slate-300",
              disabled && "opacity-50",
            )}
          >
            {label}
          </label>
        )}

        <input
          ref={fileInputRef}
          id={inputId}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled || isUploading}
          tabIndex={-1}
          className="sr-only"
          onChange={(event) => {
            const picked = event.target.files
              ? Array.from(event.target.files)
              : [];
            processIncomingFiles(picked);
            event.target.value = "";
          }}
        />

        {hasSelection ? (
          /* ── Selected Preview Card ── */
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={cn(
              "overflow-hidden rounded-xl border border-slate-200 bg-white transition-all dark:border-[#1f2937] dark:bg-[#161b22]",
              sz.cardPadding,
              isDragging && "border-primary bg-primary/5 ring-2 ring-primary/20",
              activeError && "border-red-400 dark:border-red-500",
              disabled && "opacity-60",
            )}
          >
            {activePreviewUrl ? (
              <div
                className={cn(
                  "relative w-full overflow-hidden rounded-lg border border-slate-100 bg-slate-50 dark:border-[#1f2937] dark:bg-[#0d1117]",
                  sz.preview,
                )}
              >
                <img
                  src={activePreviewUrl}
                  alt={activeFiles[0]?.name ?? label ?? "Uploaded preview"}
                  className="h-full w-full object-cover"
                />

                {isUploading && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/60 p-4 text-white backdrop-blur-[1px]">
                    <svg
                      className="h-6 w-6 animate-spin text-white"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                      />
                    </svg>
                    <span className="text-xs font-semibold">
                      {clampedProgress !== undefined
                        ? `Uploading ${clampedProgress}%`
                        : "Uploading..."}
                    </span>
                    {clampedProgress !== undefined && (
                      <div
                        role="progressbar"
                        aria-label="Upload progress"
                        aria-valuenow={clampedProgress}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        className="h-1.5 w-36 overflow-hidden rounded-full bg-white/25"
                      >
                        <div
                          className="h-full rounded-full bg-primary transition-all duration-200"
                          style={{ width: `${clampedProgress}%` }}
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              /* Non-Image File List */
              <div className="space-y-2">
                {activeFiles.map((file, idx) => (
                  <div
                    key={`${file.name}-${idx}`}
                    className="flex items-center gap-3 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2.5 dark:border-[#1f2937] dark:bg-[#0d1117]"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary dark:bg-primary/20">
                      <svg
                        className="h-4.5 w-4.5"
                        viewBox="0 0 16 16"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M4 2H9.5L12.5 5V13C12.5 13.5523 12.0523 14 11.5 14H4C3.44772 14 3 13.5523 3 13V3C3 2.44772 3.44772 2 4 2Z"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M9.25 2V5.25H12.5"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
                        {file.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {formatFileSize(file.size)}
                      </p>
                    </div>
                    {isUploading && (
                      <svg
                        className="h-4 w-4 shrink-0 animate-spin text-primary"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                        />
                      </svg>
                    )}
                  </div>
                ))}

                {isUploading && clampedProgress !== undefined && (
                  <div
                    role="progressbar"
                    aria-label="Upload progress"
                    aria-valuenow={clampedProgress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-[#1f2937]"
                  >
                    <div
                      className="h-full rounded-full bg-primary transition-all duration-200"
                      style={{ width: `${clampedProgress}%` }}
                    />
                  </div>
                )}
              </div>
            )}

            {/* Action Toolbar */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0 flex-1">
                {activePreviewUrl && activeFiles[0] && (
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      {activeFiles[0].name}
                    </span>{" "}
                    · {formatFileSize(activeFiles[0].size)}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={disabled || isUploading}
                  onClick={openFileDialog}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors",
                    "hover:bg-slate-50 dark:border-[#1f2937] dark:bg-[#0d1117] dark:text-slate-200 dark:hover:bg-[#1f2937]",
                    "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40",
                    "disabled:cursor-not-allowed disabled:opacity-50",
                  )}
                >
                  Replace
                </button>

                <button
                  type="button"
                  disabled={disabled || isUploading}
                  onClick={handleRemove}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50/60 px-3 py-1.5 text-xs font-semibold text-red-600 transition-colors",
                    "hover:bg-red-100/80 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-400 dark:hover:bg-red-950/50",
                    "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-red-400/40",
                    "disabled:cursor-not-allowed disabled:opacity-50",
                  )}
                >
                  Remove
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* ── Empty Dropzone Trigger ── */
          <div
            role="button"
            tabIndex={disabled ? -1 : 0}
            aria-label={label ?? "Upload file"}
            aria-disabled={disabled || isUploading || undefined}
            onClick={openFileDialog}
            onKeyDown={handleKeyDown}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={cn(
              "group relative flex rounded-xl border-2 border-dashed transition-all outline-hidden",
              "focus-visible:ring-2 focus-visible:ring-primary/40",
              compact
                ? cn("flex-row items-center gap-3.5 text-left", sz.compactPadding)
                : cn("flex-col items-center justify-center text-center", sz.verticalPadding),
              !isDragging &&
                !activeError &&
                "border-slate-200 bg-slate-50/70 hover:border-primary/60 hover:bg-primary/5 dark:border-[#1f2937] dark:bg-[#0d1117]/70 dark:hover:border-primary/60 dark:hover:bg-primary/10",
              isDragging &&
                "border-primary bg-primary/5 ring-2 ring-primary/20 dark:border-primary dark:bg-primary/10",
              activeError &&
                "border-red-400 bg-red-50/30 dark:border-red-500 dark:bg-red-950/20",
              disabled || isUploading
                ? "cursor-not-allowed opacity-60"
                : "cursor-pointer",
            )}
          >
            <div
              className={cn(
                "flex shrink-0 items-center justify-center rounded-full bg-white text-primary shadow-2xs ring-1 ring-slate-200/80 transition-transform group-hover:scale-105 dark:bg-[#161b22] dark:ring-[#1f2937]",
                sz.iconWrap,
                !compact && "mb-3",
              )}
            >
              {isUploading ? (
                <svg
                  className={cn("animate-spin text-primary", sz.icon)}
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
              ) : (
                <svg
                  className={sz.icon}
                  viewBox="0 0 20 20"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M10 13V4M10 4L6.5 7.5M10 4L13.5 7.5"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M3.5 13.5V14.5C3.5 15.6046 4.39543 16.5 5.5 16.5H14.5C15.6046 16.5 16.5 15.6046 16.5 14.5V13.5"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                  />
                </svg>
              )}
            </div>

            <div className="min-w-0">
              <p className={cn("font-semibold text-slate-900 dark:text-white", sz.title)}>
                {isUploading ? (
                  clampedProgress !== undefined ? (
                    `Uploading ${clampedProgress}%...`
                  ) : (
                    "Uploading..."
                  )
                ) : (
                  <>
                    <span className="text-primary">Click to upload</span> or drag
                    and drop
                  </>
                )}
              </p>
              {(accept ?? maxSizeBytes !== undefined) && (
                <p className={cn("mt-1 text-slate-500 dark:text-slate-400", sz.meta)}>
                  {[
                    accept ? accept.replace(/,/g, ", ") : null,
                    maxSizeBytes !== undefined
                      ? `Max ${formatFileSize(maxSizeBytes)}`
                      : null,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              )}
            </div>

            {isUploading && clampedProgress !== undefined && (
              <div
                role="progressbar"
                aria-label="Upload progress"
                aria-valuenow={clampedProgress}
                aria-valuemin={0}
                aria-valuemax={100}
                className="mt-3 h-1.5 w-44 overflow-hidden rounded-full bg-slate-200 dark:bg-[#1f2937]"
              >
                <div
                  className="h-full rounded-full bg-primary transition-all duration-200"
                  style={{ width: `${clampedProgress}%` }}
                />
              </div>
            )}
          </div>
        )}

        {description && !activeError && (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {description}
          </p>
        )}
        {hint && !activeError && (
          <p className="text-xs text-slate-500 dark:text-slate-400">{hint}</p>
        )}
        {activeError && (
          <p role="alert" className="text-xs text-red-500 dark:text-red-400">
            {activeError}
          </p>
        )}
      </div>
    );
  },
);
