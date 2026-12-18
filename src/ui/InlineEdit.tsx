"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/shared/utils/cn";

// ─── Types ────────────────────────────────────────────────────────────────────

export type InlineEditMode = "text" | "select";
export type InlineEditInputType = "text" | "number" | "tel" | "email" | "url";
export type InlineEditSize = "sm" | "md" | "lg";

export interface InlineEditOption {
  label: string;
  value: string;
  disabled?: boolean;
}

export interface InlineEditProps {
  value?: string;
  defaultValue?: string;
  onCommit?: (nextValue: string) => void;
  onCancel?: () => void;
  mode?: InlineEditMode;
  inputType?: InlineEditInputType;
  options?: InlineEditOption[];
  placeholder?: string;
  size?: InlineEditSize;
  disabled?: boolean;
  selectOnFocus?: boolean;
  ariaLabel?: string;
  className?: string;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const SIZE_CLASSES: Record<InlineEditSize, string> = {
  sm: "h-7 px-2 text-xs",
  md: "h-9 px-2.5 text-sm",
  lg: "h-10 px-3 text-base",
};

const ICON_SIZE_CLASSES: Record<InlineEditSize, string> = {
  sm: "h-3 w-3",
  md: "h-3.5 w-3.5",
  lg: "h-4 w-4",
};

// ─── Component ────────────────────────────────────────────────────────────────

export function InlineEdit({
  value,
  defaultValue = "",
  onCommit,
  onCancel,
  mode = "text",
  inputType = "text",
  options = [],
  placeholder = "Empty",
  size = "md",
  disabled = false,
  selectOnFocus = true,
  ariaLabel,
  className,
}: InlineEditProps) {
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState(defaultValue);
  const committedValue = isControlled ? value : internalValue;

  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(committedValue);

  const inputRef = useRef<HTMLInputElement>(null);
  const skipBlurCommitRef = useRef(false);

  // Keep draft synchronized with external value updates while idle
  if (!isEditing && !Object.is(draft, committedValue)) {
    setDraft(committedValue);
  }

  useEffect(() => {
    if (!isEditing || mode !== "text") return;
    const input = inputRef.current;
    if (!input) return;
    input.focus();
    if (selectOnFocus && inputType !== "number" && inputType !== "email") {
      input.select();
    } else if (selectOnFocus) {
      try {
        input.select();
      } catch {
        // Some input types do not support selection ranges in all browsers
      }
    }
  }, [isEditing, mode, selectOnFocus, inputType]);

  const startEditing = () => {
    if (disabled) return;
    skipBlurCommitRef.current = false;
    setDraft(committedValue);
    setIsEditing(true);
  };

  const commitEdit = () => {
    const nextValue = draft;
    skipBlurCommitRef.current = true;
    setIsEditing(false);
    if (nextValue !== committedValue) {
      if (!isControlled) {
        setInternalValue(nextValue);
      }
      onCommit?.(nextValue);
    }
  };

  const cancelEdit = () => {
    skipBlurCommitRef.current = true;
    setDraft(committedValue);
    setIsEditing(false);
    onCancel?.();
  };

  if (mode === "select") {
    const hasMatchingOption = options.some((opt) => opt.value === committedValue);

    return (
      <div className={cn("group relative inline-flex w-full items-center", className)}>
        <select
          value={committedValue}
          disabled={disabled}
          aria-label={ariaLabel ?? placeholder}
          onChange={(event) => {
            const nextValue = event.target.value;
            if (nextValue !== committedValue) {
              if (!isControlled) {
                setInternalValue(nextValue);
              }
              onCommit?.(nextValue);
            }
          }}
          className={cn(
            "w-full min-w-0 appearance-none truncate rounded-lg border border-transparent bg-transparent font-normal transition-colors",
            SIZE_CLASSES[size],
            !disabled && "pr-8",
            committedValue
              ? "text-slate-900 dark:text-white"
              : "italic text-slate-400 dark:text-slate-500",
            !disabled && [
              "cursor-pointer",
              "hover:bg-slate-100 dark:hover:bg-[#1f2937]",
              "focus:border-primary focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-primary/25",
              "dark:focus:border-primary dark:focus:bg-[#0d1117]",
            ],
            disabled && "cursor-not-allowed opacity-50",
          )}
        >
          {!hasMatchingOption && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option key={option.value} value={option.value} disabled={option.disabled}>
              {option.label}
            </option>
          ))}
        </select>

        {!disabled && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-2 flex items-center text-slate-400 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 dark:text-slate-500"
          >
            <svg
              className={ICON_SIZE_CLASSES[size]}
              viewBox="0 0 16 16"
              fill="none"
            >
              <path
                d="M4.5 6.5L8 10l3.5-3.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        )}
      </div>
    );
  }

  if (isEditing) {
    return (
      <input
        ref={inputRef}
        type={inputType}
        value={draft}
        placeholder={placeholder}
        disabled={disabled}
        aria-label={ariaLabel ?? placeholder}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={() => {
          if (skipBlurCommitRef.current) {
            skipBlurCommitRef.current = false;
            return;
          }
          commitEdit();
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            commitEdit();
          } else if (event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            cancelEdit();
          }
        }}
        className={cn(
          "w-full rounded-lg border border-primary bg-white text-slate-900 outline-hidden ring-2 ring-primary/25 transition-shadow",
          "placeholder:text-slate-400 dark:border-primary dark:bg-[#0d1117] dark:text-white dark:placeholder:text-slate-500",
          SIZE_CLASSES[size],
          className,
        )}
      />
    );
  }

  return (
    <button
      type="button"
      disabled={disabled}
      aria-label={ariaLabel ?? (committedValue || placeholder)}
      onClick={startEditing}
      className={cn(
        "group inline-flex w-full min-w-0 items-center justify-between gap-2 rounded-lg border border-transparent text-left transition-colors",
        SIZE_CLASSES[size],
        !disabled && [
          "cursor-text",
          "hover:bg-slate-100 dark:hover:bg-[#1f2937]",
          "focus-visible:border-primary/40 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/25",
        ],
        disabled && "cursor-not-allowed opacity-50",
        className,
      )}
    >
      <span
        className={cn(
          "min-w-0 flex-1 truncate",
          committedValue
            ? "text-slate-900 dark:text-white"
            : "italic text-slate-400 dark:text-slate-500",
        )}
      >
        {committedValue || placeholder}
      </span>

      {!disabled && (
        <span
          aria-hidden="true"
          className="shrink-0 text-slate-400 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 dark:text-slate-500"
        >
          <svg
            className={ICON_SIZE_CLASSES[size]}
            viewBox="0 0 16 16"
            fill="none"
          >
            <path
              d="M11.333 2.667a1.414 1.414 0 0 1 2 2L5.333 12.667 2.667 13.333l.666-2.666 8-8Z"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      )}
    </button>
  );
}
