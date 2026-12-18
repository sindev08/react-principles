"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type InputHTMLAttributes,
  type PointerEvent as ReactPointerEvent,
  type TouchEvent,
} from "react";
import { cn } from "@/shared/utils/cn";
import { AdaptivePopover } from "./AdaptivePopover";

// ─── Types ────────────────────────────────────────────────────────────────────

export type TimePickerSize = "sm" | "md" | "lg";
export type TimePickerFormat = "24h" | "12h";

export interface TimePickerProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    "size" | "value" | "defaultValue" | "onChange" | "type"
  > {
  label?: string;
  description?: string;
  error?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  size?: TimePickerSize;
  format?: TimePickerFormat;
  hourStep?: number;
  minuteStep?: number;
  presets?: string[];
  clearable?: boolean;
  mobileTitle?: string;
}

// ─── Constants & Viewport Detection ───────────────────────────────────────────

const DEFAULT_PRESETS = ["08:00", "09:00", "12:00", "15:00", "19:00"];

const SIZE_CLASSES: Record<
  TimePickerSize,
  { container: string; input: string; label: string; icon: string }
> = {
  sm: {
    container: "h-8",
    input: "px-3 text-xs",
    label: "text-xs",
    icon: "h-3.5 w-3.5",
  },
  md: {
    container: "h-10",
    input: "px-3.5 text-sm",
    label: "text-sm",
    icon: "h-4 w-4",
  },
  lg: {
    container: "h-12",
    input: "px-4 text-base",
    label: "text-sm",
    icon: "h-4.5 w-4.5",
  },
};

const DESKTOP_MEDIA_QUERY = "(min-width: 640px)";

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

// ─── Time Parsing & Formatting Utilities ──────────────────────────────────────

export function parseTimeHHmm(
  raw: string,
): { hour: number; minute: number } | undefined {
  const trimmed = raw.trim();
  const match = /^(\d{1,2}):(\d{2})$/.exec(trimmed);
  if (!match) return undefined;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (
    Number.isNaN(hour) ||
    Number.isNaN(minute) ||
    hour < 0 ||
    hour > 23 ||
    minute < 0 ||
    minute > 59
  ) {
    return undefined;
  }
  return { hour, minute };
}

export function formatTimeDisplay(
  value: string,
  format: TimePickerFormat,
): string {
  const parsed = parseTimeHHmm(value);
  if (!parsed) return value;

  const mm = String(parsed.minute).padStart(2, "0");
  if (format === "24h") {
    return `${String(parsed.hour).padStart(2, "0")}:${mm}`;
  }

  const period = parsed.hour >= 12 ? "PM" : "AM";
  const hour12 = parsed.hour % 12 === 0 ? 12 : parsed.hour % 12;
  return `${String(hour12).padStart(2, "0")}:${mm} ${period}`;
}

export function sanitizeTimeInput(raw: string, prev = ""): string {
  const cleaned = raw.replace(/\./g, ":").replace(/[^0-9:]/g, "");

  if (cleaned.includes(":")) {
    const colonIdx = cleaned.indexOf(":");
    const hoursPart = cleaned.slice(0, colonIdx).slice(0, 2);
    const minsPart = cleaned
      .slice(colonIdx + 1)
      .replace(/:/g, "")
      .slice(0, 2);
    return `${hoursPart}:${minsPart}`;
  }

  const digits = cleaned.slice(0, 4);
  const justDeletedColon =
    prev.includes(":") && prev.replace(/:/g, "") === digits;

  if (digits.length > 2 && !justDeletedColon) {
    return `${digits.slice(0, 2)}:${digits.slice(2, 4)}`;
  }

  return digits;
}

export function normalizeTimeInput(raw: string, fallback = ""): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";

  const meridiemMatch = /^(\d{1,2})(?::(\d{1,2}))?\s*(am|pm)$/i.exec(trimmed);
  if (meridiemMatch) {
    let h = Math.min(12, Math.max(1, Number(meridiemMatch[1])));
    const m = Math.min(59, Math.max(0, Number(meridiemMatch[2] ?? "0")));
    const isPm = meridiemMatch[3]?.toLowerCase() === "pm";
    if (isPm && h < 12) h += 12;
    if (!isPm && h === 12) h = 0;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  }

  const colonMatch = /^(\d{1,2}):(\d{0,2})$/.exec(trimmed);
  if (colonMatch) {
    const h = Math.min(23, Math.max(0, Number(colonMatch[1] || "0")));
    const m = Math.min(59, Math.max(0, Number(colonMatch[2] || "0")));
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  }

  const digitsOnly = /^\d{1,4}$/.exec(trimmed);
  if (digitsOnly) {
    let hNum = 0;
    let mNum = 0;
    if (trimmed.length <= 2) {
      hNum = Number(trimmed);
      mNum = 0;
    } else if (trimmed.length === 3) {
      hNum = Number(trimmed.slice(0, 1));
      mNum = Number(trimmed.slice(1, 3));
    } else {
      hNum = Number(trimmed.slice(0, 2));
      mNum = Number(trimmed.slice(2, 4));
    }
    const h = Math.min(23, Math.max(0, hNum));
    const m = Math.min(59, Math.max(0, mNum));
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  }

  return fallback;
}

// ─── Component ────────────────────────────────────────────────────────────────

export const TimePicker = forwardRef<HTMLInputElement, TimePickerProps>(
  function TimePickerRoot(
    {
      label,
      description,
      error,
      value,
      defaultValue,
      onChange,
      placeholder = "Select time",
      size = "md",
      format = "24h",
      hourStep = 1,
      minuteStep = 1,
      presets = DEFAULT_PRESETS,
      clearable = true,
      mobileTitle,
      disabled,
      name,
      id,
      className,
      "aria-describedby": ariaDescribedBy,
      "aria-invalid": ariaInvalid,
      ...rest
    },
    ref,
  ) {
    const isDesktop = useIsDesktop();
    const [open, setOpen] = useState(false);
    const [internalValue, setInternalValue] = useState<string>(
      defaultValue ?? "",
    );
    const [isFocused, setIsFocused] = useState(false);
    const [draftText, setDraftText] = useState<string>("");
    const [activeDialField, setActiveDialField] = useState<
      "hour" | "minute" | null
    >(null);
    const [hourBuffer, setHourBuffer] = useState<string | null>(null);
    const [minuteBuffer, setMinuteBuffer] = useState<string | null>(null);

    const anchorRef = useRef<HTMLDivElement>(null);
    const hourInputRef = useRef<HTMLInputElement>(null);
    const minuteInputRef = useRef<HTMLInputElement>(null);
    const dialTouchRef = useRef<{
      field: "hour" | "minute";
      startY: number;
      lastY: number;
      pointerId: number | null;
      swiped: boolean;
    } | null>(null);
    const suppressDialFocusRef = useRef(false);
    const popoverId = useId();

    const isControlled = value !== undefined;
    const currentValue = isControlled ? value : internalValue;
    const parsedValue = useMemo(
      () => parseTimeHHmm(currentValue),
      [currentValue],
    );

    const selectedHour24 = parsedValue?.hour;
    const selectedMinute = parsedValue?.minute;
    const activePeriod: "AM" | "PM" =
      selectedHour24 !== undefined && selectedHour24 >= 12 ? "PM" : "AM";

    const safeHourStep = Math.max(1, Math.min(12, Math.floor(hourStep) || 1));
    const safeStep = Math.max(1, Math.min(30, Math.floor(minuteStep) || 1));

    const formattedDialHour = useMemo(() => {
      if (selectedHour24 === undefined) return "";
      if (format === "24h") {
        return String(selectedHour24).padStart(2, "0");
      }
      const h12 = selectedHour24 % 12 === 0 ? 12 : selectedHour24 % 12;
      return String(h12).padStart(2, "0");
    }, [selectedHour24, format]);

    const formattedDialMinute = useMemo(() => {
      if (selectedMinute === undefined) return "";
      return String(selectedMinute).padStart(2, "0");
    }, [selectedMinute]);

    const dialHourDisplay = hourBuffer !== null ? hourBuffer : formattedDialHour;
    const dialMinuteDisplay =
      minuteBuffer !== null ? minuteBuffer : formattedDialMinute;

    const handlePopoverOpenChange = useCallback((nextOpen: boolean) => {
      setOpen(nextOpen);
      if (!nextOpen) {
        setActiveDialField(null);
        setHourBuffer(null);
        setMinuteBuffer(null);
      }
    }, []);

    const commitValue = useCallback(
      (next: string) => {
        if (!isControlled) {
          setInternalValue(next);
        }
        onChange?.(next);
      },
      [isControlled, onChange],
    );

    const commitDraft = useCallback(
      (rawDraft: string) => {
        const normalized = normalizeTimeInput(rawDraft, currentValue);
        setDraftText(normalized);
        if (normalized !== currentValue) {
          commitValue(normalized);
        }
      },
      [currentValue, commitValue],
    );

    const handleHourSelect = useCallback(
      (hour24: number) => {
        const hh = String(hour24).padStart(2, "0");
        const mm =
          selectedMinute !== undefined
            ? String(selectedMinute).padStart(2, "0")
            : "00";
        const next = `${hh}:${mm}`;
        setDraftText(next);
        commitValue(next);
      },
      [selectedMinute, commitValue],
    );

    const commitDialHour = useCallback(
      (rawDigits: string) => {
        if (!rawDigits) return;
        const parsedNum = Number(rawDigits);
        if (Number.isNaN(parsedNum)) return;

        let hour24: number;
        if (format === "24h") {
          hour24 = Math.min(23, Math.max(0, parsedNum));
        } else {
          const clamped12 = Math.min(12, Math.max(1, parsedNum));
          if (activePeriod === "PM") {
            hour24 = clamped12 === 12 ? 12 : clamped12 + 12;
          } else {
            hour24 = clamped12 === 12 ? 0 : clamped12;
          }
        }
        handleHourSelect(hour24);
      },
      [format, activePeriod, handleHourSelect],
    );

    const commitDialMinute = useCallback(
      (rawDigits: string) => {
        if (!rawDigits) return;
        const parsedNum = Number(rawDigits);
        if (Number.isNaN(parsedNum)) return;

        const minute = Math.min(59, Math.max(0, parsedNum));
        const hh =
          selectedHour24 !== undefined
            ? String(selectedHour24).padStart(2, "0")
            : activePeriod === "PM" && format === "12h"
              ? "12"
              : "00";
        const next = `${hh}:${String(minute).padStart(2, "0")}`;
        setDraftText(next);
        commitValue(next);
      },
      [selectedHour24, activePeriod, format, commitValue],
    );

    const stepHour = useCallback(
      (delta: 1 | -1) => {
        setHourBuffer(null);
        let nextHour24: number;
        if (format === "24h") {
          const baseHour = selectedHour24 ?? 0;
          nextHour24 = (((baseHour + delta * safeHourStep) % 24) + 24) % 24;
        } else {
          const baseHour12 =
            selectedHour24 === undefined
              ? 12
              : selectedHour24 % 12 === 0
                ? 12
                : selectedHour24 % 12;
          const nextHour12 =
            ((((baseHour12 - 1 + delta * safeHourStep) % 12) + 12) % 12) + 1;
          if (activePeriod === "PM") {
            nextHour24 = nextHour12 === 12 ? 12 : nextHour12 + 12;
          } else {
            nextHour24 = nextHour12 === 12 ? 0 : nextHour12;
          }
        }
        handleHourSelect(nextHour24);
      },
      [format, selectedHour24, safeHourStep, activePeriod, handleHourSelect],
    );

    const stepMinute = useCallback(
      (delta: 1 | -1) => {
        setMinuteBuffer(null);
        const baseMinute = selectedMinute ?? 0;
        const nextMinute = (((baseMinute + delta * safeStep) % 60) + 60) % 60;
        const hh =
          selectedHour24 !== undefined
            ? String(selectedHour24).padStart(2, "0")
            : activePeriod === "PM" && format === "12h"
              ? "12"
              : "00";
        const next = `${hh}:${String(nextMinute).padStart(2, "0")}`;
        setDraftText(next);
        commitValue(next);
      },
      [
        selectedMinute,
        safeStep,
        selectedHour24,
        activePeriod,
        format,
        commitValue,
      ],
    );

    const handleHourInputChange = useCallback(
      (raw: string) => {
        const cleaned = raw.replace(/\D/g, "");
        let digits = cleaned;

        if (
          hourBuffer === null &&
          formattedDialHour &&
          cleaned.length > 2 &&
          cleaned.startsWith(formattedDialHour)
        ) {
          digits = cleaned.slice(formattedDialHour.length);
        }

        digits = digits.slice(0, 2);

        if (digits.length === 2) {
          commitDialHour(digits);
          setHourBuffer(null);
          setMinuteBuffer(null);
          minuteInputRef.current?.focus();
        } else {
          setHourBuffer(digits);
        }
      },
      [hourBuffer, formattedDialHour, commitDialHour],
    );

    const handleMinuteInputChange = useCallback(
      (raw: string) => {
        const cleaned = raw.replace(/\D/g, "");
        let digits = cleaned;

        if (
          minuteBuffer === null &&
          formattedDialMinute &&
          cleaned.length > 2 &&
          cleaned.startsWith(formattedDialMinute)
        ) {
          digits = cleaned.slice(formattedDialMinute.length);
        }

        digits = digits.slice(0, 2);

        if (digits.length === 2) {
          commitDialMinute(digits);
          setMinuteBuffer(null);
        } else {
          setMinuteBuffer(digits);
        }
      },
      [minuteBuffer, formattedDialMinute, commitDialMinute],
    );

    const handlePeriodSelect = useCallback(
      (targetPeriod: "AM" | "PM") => {
        setHourBuffer(null);
        setMinuteBuffer(null);
        const baseHour = selectedHour24 ?? (targetPeriod === "PM" ? 12 : 9);
        let nextHour = baseHour;
        if (targetPeriod === "PM" && baseHour < 12) {
          nextHour = baseHour + 12;
        } else if (targetPeriod === "AM" && baseHour >= 12) {
          nextHour = baseHour - 12;
        }
        const hh = String(nextHour).padStart(2, "0");
        const mm =
          selectedMinute !== undefined
            ? String(selectedMinute).padStart(2, "0")
            : "00";
        const next = `${hh}:${mm}`;
        setDraftText(next);
        commitValue(next);
      },
      [selectedHour24, selectedMinute, commitValue],
    );

    const handlePresetClick = useCallback(
      (preset: string) => {
        const normalized = normalizeTimeInput(preset, preset);
        setDraftText(normalized);
        commitValue(normalized);
        handlePopoverOpenChange(false);
      },
      [commitValue, handlePopoverOpenChange],
    );

    const handleNow = useCallback(() => {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, "0");
      const mm = String(now.getMinutes()).padStart(2, "0");
      const next = `${hh}:${mm}`;
      setDraftText(next);
      commitValue(next);
      handlePopoverOpenChange(false);
    }, [commitValue, handlePopoverOpenChange]);

    const handleClear = useCallback(() => {
      setDraftText("");
      commitValue("");
      handlePopoverOpenChange(false);
    }, [commitValue, handlePopoverOpenChange]);

    const handleDone = useCallback(() => {
      if (hourBuffer) {
        commitDialHour(hourBuffer);
      }
      if (minuteBuffer) {
        commitDialMinute(minuteBuffer);
      }
      handlePopoverOpenChange(false);
    }, [
      hourBuffer,
      minuteBuffer,
      commitDialHour,
      commitDialMinute,
      handlePopoverOpenChange,
    ]);

    const stepDialField = useCallback(
      (field: "hour" | "minute", direction: 1 | -1) => {
        setActiveDialField(field);
        if (field === "hour") {
          stepHour(direction);
        } else {
          stepMinute(direction);
        }
      },
      [stepHour, stepMinute],
    );

    const handleDialTouchStart = useCallback(
      (
        field: "hour" | "minute",
        event: TouchEvent<HTMLInputElement>,
      ) => {
        event.stopPropagation();
        const clientY = event.touches[0]?.clientY;
        if (clientY === undefined) return;
        dialTouchRef.current = {
          field,
          startY: clientY,
          lastY: clientY,
          pointerId: null,
          swiped: false,
        };
      },
      [],
    );

    const handleDialTouchMove = useCallback(
      (event: TouchEvent<HTMLInputElement>) => {
        event.stopPropagation();
        const state = dialTouchRef.current;
        const clientY = event.touches[0]?.clientY;
        if (!state || clientY === undefined) return;
        const stepPx = 20;
        const deltaY = clientY - state.lastY;
        if (!state.swiped && Math.abs(clientY - state.startY) >= 6) {
          state.swiped = true;
          suppressDialFocusRef.current = true;
          event.currentTarget.blur();
        }
        if (Math.abs(deltaY) < stepPx) return;
        const direction: 1 | -1 = deltaY < 0 ? 1 : -1;
        state.lastY = clientY;
        state.swiped = true;
        suppressDialFocusRef.current = true;
        stepDialField(state.field, direction);
      },
      [stepDialField],
    );

    const handleDialTouchEnd = useCallback(
      (event: TouchEvent<HTMLInputElement>) => {
        event.stopPropagation();
        if (dialTouchRef.current?.swiped) {
          event.preventDefault();
          event.currentTarget.blur();
          window.setTimeout(() => {
            suppressDialFocusRef.current = false;
          }, 80);
        }
        dialTouchRef.current = null;
      },
      [],
    );

    const handleDialPointerDown = useCallback(
      (
        field: "hour" | "minute",
        event: ReactPointerEvent<HTMLInputElement>,
      ) => {
        event.stopPropagation();
        if (event.pointerType === "touch") return;
        if (event.button !== 0) return;
        dialTouchRef.current = {
          field,
          startY: event.clientY,
          lastY: event.clientY,
          pointerId: event.pointerId ?? 1,
          swiped: false,
        };
      },
      [],
    );

    const handleDialPointerMove = useCallback(
      (event: ReactPointerEvent<HTMLInputElement>) => {
        if (event.pointerType === "touch") return;
        const state = dialTouchRef.current;
        if (state === null) return;
        const pointerId = event.pointerId ?? 1;
        if (state.pointerId !== pointerId) return;
        if (!state.swiped && Math.abs(event.clientY - state.startY) >= 6) {
          state.swiped = true;
          suppressDialFocusRef.current = true;
          event.currentTarget.blur();
          try {
            event.currentTarget.setPointerCapture?.(pointerId);
          } catch {
            // Ignore synthetic pointer ids in tests
          }
        }
        const stepPx = 20;
        const deltaY = event.clientY - state.lastY;
        if (Math.abs(deltaY) < stepPx) return;
        const direction: 1 | -1 = deltaY < 0 ? 1 : -1;
        state.lastY = event.clientY;
        stepDialField(state.field, direction);
      },
      [stepDialField],
    );

    const handleDialPointerEnd = useCallback(
      (event: ReactPointerEvent<HTMLInputElement>) => {
        event.stopPropagation();
        if (event.pointerType === "touch") return;
        if (dialTouchRef.current?.swiped) {
          event.preventDefault();
          event.currentTarget.blur();
          window.setTimeout(() => {
            suppressDialFocusRef.current = false;
          }, 80);
        }
        dialTouchRef.current = null;
      },
      [],
    );

    const stepHourRef = useRef(stepHour);
    const stepMinuteRef = useRef(stepMinute);
    useEffect(() => {
      stepHourRef.current = stepHour;
      stepMinuteRef.current = stepMinute;
    }, [stepHour, stepMinute]);

    const hourCleanupRef = useRef<(() => void) | null>(null);
    const minuteCleanupRef = useRef<(() => void) | null>(null);

    const setHourInputNode = useCallback((node: HTMLInputElement | null) => {
      hourCleanupRef.current?.();
      hourCleanupRef.current = null;
      hourInputRef.current = node;
      if (!node) return;

      const onWheel = (event: WheelEvent) => {
        if (event.deltaY === 0) return;
        event.preventDefault();
        setActiveDialField("hour");
        stepHourRef.current(event.deltaY < 0 ? 1 : -1);
      };
      const onTouchMove = (event: globalThis.TouchEvent) => {
        if (event.cancelable) event.preventDefault();
      };

      node.addEventListener("wheel", onWheel, { passive: false });
      node.addEventListener("touchmove", onTouchMove, { passive: false });
      hourCleanupRef.current = () => {
        node.removeEventListener("wheel", onWheel);
        node.removeEventListener("touchmove", onTouchMove);
      };
    }, []);

    const setMinuteInputNode = useCallback((node: HTMLInputElement | null) => {
      minuteCleanupRef.current?.();
      minuteCleanupRef.current = null;
      minuteInputRef.current = node;
      if (!node) return;

      const onWheel = (event: WheelEvent) => {
        if (event.deltaY === 0) return;
        event.preventDefault();
        setActiveDialField("minute");
        stepMinuteRef.current(event.deltaY < 0 ? 1 : -1);
      };
      const onTouchMove = (event: globalThis.TouchEvent) => {
        if (event.cancelable) event.preventDefault();
      };

      node.addEventListener("wheel", onWheel, { passive: false });
      node.addEventListener("touchmove", onTouchMove, { passive: false });
      minuteCleanupRef.current = () => {
        node.removeEventListener("wheel", onWheel);
        node.removeEventListener("touchmove", onTouchMove);
      };
    }, []);

    const inputId =
      id ?? (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);
    const s = SIZE_CLASSES[size];
    const displayValue = currentValue
      ? formatTimeDisplay(currentValue, format)
      : "";
    const desktopInputValue = isFocused ? draftText : displayValue;
    const showInlineClear = Boolean(clearable && currentValue && !disabled);

    return (
      <div className={cn("flex flex-col gap-1.5", className)}>
        {label && (
          <label
            htmlFor={inputId}
            className={cn(
              "font-medium text-slate-700 dark:text-slate-300",
              s.label,
              disabled && "opacity-50",
            )}
          >
            {label}
          </label>
        )}

        <div
          ref={anchorRef}
          className={cn(
            "relative flex w-full items-center rounded-lg border border-slate-200 bg-white transition-all",
            "hover:border-slate-300 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20",
            "dark:border-[#1f2937] dark:bg-[#0d1117] dark:hover:border-slate-600 dark:focus-within:border-primary",
            s.container,
            (open || isFocused) &&
              !error &&
              "border-primary ring-2 ring-primary/20 dark:border-primary",
            error &&
              "border-red-400 focus-within:border-red-400 focus-within:ring-red-400/20 dark:border-red-500 dark:focus-within:border-red-500",
            disabled && "cursor-not-allowed opacity-50",
          )}
        >
          {isDesktop ? (
            <input
              id={inputId}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              disabled={disabled}
              value={desktopInputValue}
              placeholder={placeholder}
              aria-describedby={ariaDescribedBy}
              aria-invalid={Boolean(error) || ariaInvalid}
              onClick={() => {
                if (!disabled) setOpen(true);
              }}
              onFocus={() => {
                setIsFocused(true);
                setDraftText(currentValue);
              }}
              onChange={(event) => {
                if (format === "12h" && /[apm]/i.test(event.target.value)) {
                  setDraftText(event.target.value.slice(0, 8));
                } else {
                  setDraftText(sanitizeTimeInput(event.target.value, draftText));
                }
              }}
              onBlur={() => {
                setIsFocused(false);
                commitDraft(draftText);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  commitDraft(draftText);
                  setOpen(false);
                } else if (event.key === "Escape") {
                  setOpen(false);
                }
              }}
              className={cn(
                "h-full w-full min-w-0 bg-transparent text-slate-900 outline-hidden placeholder:text-slate-400",
                "dark:text-white dark:placeholder:text-slate-500",
                "disabled:cursor-not-allowed",
                s.input,
                showInlineClear ? "pr-16" : "pr-10",
              )}
            />
          ) : (
            <button
              id={inputId}
              type="button"
              disabled={disabled}
              aria-expanded={open}
              aria-haspopup="dialog"
              aria-controls={open ? popoverId : undefined}
              aria-describedby={ariaDescribedBy}
              onClick={() => {
                if (!disabled) setOpen((prev) => !prev);
              }}
              className={cn(
                "flex h-full w-full items-center text-left outline-hidden",
                "disabled:cursor-not-allowed",
                s.input,
                showInlineClear ? "pr-16" : "pr-10",
                displayValue
                  ? "text-slate-900 dark:text-white"
                  : "text-slate-400 dark:text-slate-500",
              )}
            >
              <span className="truncate">{displayValue || placeholder}</span>
            </button>
          )}

          {showInlineClear && (
            <button
              type="button"
              aria-label="Clear time"
              onMouseDown={(event) => event.preventDefault()}
              onClick={(event) => {
                event.stopPropagation();
                setDraftText("");
                commitValue("");
              }}
              className={cn(
                "absolute right-8 inline-flex h-6 w-6 items-center justify-center rounded-md text-slate-400 transition-colors",
                "hover:bg-slate-100 hover:text-slate-600",
                "dark:hover:bg-[#1f2937] dark:hover:text-slate-200",
                "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40",
              )}
            >
              <svg
                className="h-3.5 w-3.5"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M12 4L4 12M4 4l8 8"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          )}

          {isDesktop ? (
            <button
              type="button"
              disabled={disabled}
              aria-label="Toggle time picker"
              aria-expanded={open}
              aria-haspopup="dialog"
              aria-controls={open ? popoverId : undefined}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                if (!disabled) setOpen((prev) => !prev);
              }}
              className={cn(
                "absolute right-1.5 inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-400 transition-colors",
                "hover:bg-slate-100 hover:text-slate-600",
                "dark:hover:bg-[#1f2937] dark:hover:text-slate-200",
                "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40",
                "disabled:cursor-not-allowed",
              )}
            >
              <svg
                className={s.icon}
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <circle
                  cx="8"
                  cy="8"
                  r="6"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <path
                  d="M8 4.75V8L10.25 9.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          ) : (
            <span
              className="pointer-events-none absolute right-3 flex items-center text-slate-400"
              aria-hidden="true"
            >
              <svg className={s.icon} viewBox="0 0 16 16" fill="none">
                <circle
                  cx="8"
                  cy="8"
                  r="6"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <path
                  d="M8 4.75V8L10.25 9.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          )}

          {/* Hidden input for canonical HH:mm form submission + ref forwarding */}
          <input
            ref={ref}
            type="hidden"
            name={name}
            value={currentValue}
            disabled={disabled}
            aria-invalid={Boolean(error) || ariaInvalid}
            {...rest}
          />
        </div>

        <AdaptivePopover
          id={popoverId}
          triggerRef={anchorRef}
          open={open}
          onOpenChange={handlePopoverOpenChange}
          mobileTitle={mobileTitle ?? label ?? placeholder}
          widthClassName="w-80"
          className="p-4"
        >
          <div className="space-y-3.5">
            {/* Header */}
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Enter time
              </span>
              <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-500 dark:bg-[#0d1117] dark:text-slate-400">
                {format}
              </span>
            </div>

            {/* Digital Dial Row */}
            <div className="flex items-center justify-center gap-2.5">
              {/* Hour Dial */}
              <div className="group flex flex-col items-center gap-1">
                <button
                  type="button"
                  aria-label="Increment hour"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => {
                    setActiveDialField("hour");
                    stepHour(1);
                  }}
                  className={cn(
                    "inline-flex h-6 w-12 items-center justify-center rounded-md transition-colors",
                    "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40",
                    activeDialField === "hour"
                      ? "text-slate-600 hover:bg-primary/10 hover:text-primary dark:text-slate-300 dark:hover:bg-primary/20"
                      : "text-slate-300 group-hover:text-slate-500 hover:bg-slate-100 hover:text-primary dark:text-slate-600 dark:group-hover:text-slate-400 dark:hover:bg-[#1f2937] dark:hover:text-primary",
                  )}
                >
                  <svg
                    className="h-2.5 w-3"
                    viewBox="0 0 12 8"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M6 1L11 7H1L6 1Z" />
                  </svg>
                </button>

                <input
                  ref={setHourInputNode}
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  aria-label="Hour"
                  placeholder={format === "12h" ? "12" : "00"}
                  value={dialHourDisplay}
                  onFocus={(event) => {
                    if (suppressDialFocusRef.current) {
                      event.currentTarget.blur();
                      return;
                    }
                    setActiveDialField("hour");
                    setHourBuffer(null);
                    event.currentTarget.select();
                  }}
                  onTouchStart={(event) => handleDialTouchStart("hour", event)}
                  onTouchMove={handleDialTouchMove}
                  onTouchEnd={handleDialTouchEnd}
                  onTouchCancel={handleDialTouchEnd}
                  onPointerDown={(event) => handleDialPointerDown("hour", event)}
                  onPointerMove={handleDialPointerMove}
                  onPointerUp={handleDialPointerEnd}
                  onPointerCancel={handleDialPointerEnd}
                  onChange={(event) =>
                    handleHourInputChange(event.target.value)
                  }
                  onBlur={() => {
                    if (hourBuffer) {
                      commitDialHour(hourBuffer);
                    }
                    setHourBuffer(null);
                    setActiveDialField((prev) =>
                      prev === "hour" ? null : prev,
                    );
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "ArrowUp") {
                      event.preventDefault();
                      stepHour(1);
                    } else if (event.key === "ArrowDown") {
                      event.preventDefault();
                      stepHour(-1);
                    } else if (event.key === "ArrowRight" || event.key === ":") {
                      event.preventDefault();
                      if (hourBuffer) {
                        commitDialHour(hourBuffer);
                        setHourBuffer(null);
                      }
                      minuteInputRef.current?.focus();
                    } else if (event.key === "Enter") {
                      event.preventDefault();
                      handleDone();
                    } else if (event.key === "Escape") {
                      handlePopoverOpenChange(false);
                    }
                  }}
                  className={cn(
                    "h-16 w-[76px] touch-none select-none rounded-xl border-2 text-center text-3xl font-semibold tabular-nums outline-hidden transition-all",
                    "placeholder:text-slate-400 dark:placeholder:text-slate-600",
                    activeDialField === "hour"
                      ? "border-primary bg-primary/5 text-primary dark:bg-primary/10"
                      : "border-transparent bg-slate-100 text-slate-900 hover:bg-slate-200/70 dark:bg-[#0d1117] dark:text-white dark:hover:bg-[#1f2937]/70",
                  )}
                />

                <button
                  type="button"
                  aria-label="Decrement hour"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => {
                    setActiveDialField("hour");
                    stepHour(-1);
                  }}
                  className={cn(
                    "inline-flex h-6 w-12 items-center justify-center rounded-md transition-colors",
                    "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40",
                    activeDialField === "hour"
                      ? "text-slate-600 hover:bg-primary/10 hover:text-primary dark:text-slate-300 dark:hover:bg-primary/20"
                      : "text-slate-300 group-hover:text-slate-500 hover:bg-slate-100 hover:text-primary dark:text-slate-600 dark:group-hover:text-slate-400 dark:hover:bg-[#1f2937] dark:hover:text-primary",
                  )}
                >
                  <svg
                    className="h-2.5 w-3"
                    viewBox="0 0 12 8"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M6 7L1 1H11L6 7Z" />
                  </svg>
                </button>
              </div>

              <span
                aria-hidden="true"
                className="select-none pb-0.5 text-2xl font-bold text-slate-400 dark:text-slate-500"
              >
                :
              </span>

              {/* Minute Dial */}
              <div className="group flex flex-col items-center gap-1">
                <button
                  type="button"
                  aria-label="Increment minute"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => {
                    setActiveDialField("minute");
                    stepMinute(1);
                  }}
                  className={cn(
                    "inline-flex h-6 w-12 items-center justify-center rounded-md transition-colors",
                    "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40",
                    activeDialField === "minute"
                      ? "text-slate-600 hover:bg-primary/10 hover:text-primary dark:text-slate-300 dark:hover:bg-primary/20"
                      : "text-slate-300 group-hover:text-slate-500 hover:bg-slate-100 hover:text-primary dark:text-slate-600 dark:group-hover:text-slate-400 dark:hover:bg-[#1f2937] dark:hover:text-primary",
                  )}
                >
                  <svg
                    className="h-2.5 w-3"
                    viewBox="0 0 12 8"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M6 1L11 7H1L6 1Z" />
                  </svg>
                </button>

                <input
                  ref={setMinuteInputNode}
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  aria-label="Minute"
                  placeholder="00"
                  value={dialMinuteDisplay}
                  onFocus={(event) => {
                    if (suppressDialFocusRef.current) {
                      event.currentTarget.blur();
                      return;
                    }
                    setActiveDialField("minute");
                    setMinuteBuffer(null);
                    event.currentTarget.select();
                  }}
                  onTouchStart={(event) => handleDialTouchStart("minute", event)}
                  onTouchMove={handleDialTouchMove}
                  onTouchEnd={handleDialTouchEnd}
                  onTouchCancel={handleDialTouchEnd}
                  onPointerDown={(event) => handleDialPointerDown("minute", event)}
                  onPointerMove={handleDialPointerMove}
                  onPointerUp={handleDialPointerEnd}
                  onPointerCancel={handleDialPointerEnd}
                  onChange={(event) =>
                    handleMinuteInputChange(event.target.value)
                  }
                  onBlur={() => {
                    if (minuteBuffer) {
                      commitDialMinute(minuteBuffer);
                    }
                    setMinuteBuffer(null);
                    setActiveDialField((prev) =>
                      prev === "minute" ? null : prev,
                    );
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "ArrowUp") {
                      event.preventDefault();
                      stepMinute(1);
                    } else if (event.key === "ArrowDown") {
                      event.preventDefault();
                      stepMinute(-1);
                    } else if (event.key === "ArrowLeft") {
                      event.preventDefault();
                      if (minuteBuffer) {
                        commitDialMinute(minuteBuffer);
                        setMinuteBuffer(null);
                      }
                      hourInputRef.current?.focus();
                    } else if (event.key === "Enter") {
                      event.preventDefault();
                      handleDone();
                    } else if (event.key === "Escape") {
                      handlePopoverOpenChange(false);
                    }
                  }}
                  className={cn(
                    "h-16 w-[76px] touch-none select-none rounded-xl border-2 text-center text-3xl font-semibold tabular-nums outline-hidden transition-all",
                    "placeholder:text-slate-400 dark:placeholder:text-slate-600",
                    activeDialField === "minute"
                      ? "border-primary bg-primary/5 text-primary dark:bg-primary/10"
                      : "border-transparent bg-slate-100 text-slate-900 hover:bg-slate-200/70 dark:bg-[#0d1117] dark:text-white dark:hover:bg-[#1f2937]/70",
                  )}
                />

                <button
                  type="button"
                  aria-label="Decrement minute"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => {
                    setActiveDialField("minute");
                    stepMinute(-1);
                  }}
                  className={cn(
                    "inline-flex h-6 w-12 items-center justify-center rounded-md transition-colors",
                    "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40",
                    activeDialField === "minute"
                      ? "text-slate-600 hover:bg-primary/10 hover:text-primary dark:text-slate-300 dark:hover:bg-primary/20"
                      : "text-slate-300 group-hover:text-slate-500 hover:bg-slate-100 hover:text-primary dark:text-slate-600 dark:group-hover:text-slate-400 dark:hover:bg-[#1f2937] dark:hover:text-primary",
                  )}
                >
                  <svg
                    className="h-2.5 w-3"
                    viewBox="0 0 12 8"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M6 7L1 1H11L6 7Z" />
                  </svg>
                </button>
              </div>

              {/* Stacked AM/PM Toggle (12h only) */}
              {format === "12h" && (
                <div
                  role="group"
                  aria-label="Period"
                  className="flex h-16 w-12 flex-col overflow-hidden rounded-xl border border-slate-200 dark:border-[#1f2937]"
                >
                  {(["AM", "PM"] as const).map((period, index) => {
                    const isActivePeriod = activePeriod === period;
                    return (
                      <button
                        key={period}
                        type="button"
                        aria-pressed={isActivePeriod}
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => handlePeriodSelect(period)}
                        className={cn(
                          "flex-1 text-xs transition-colors",
                          "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/40",
                          index === 0 &&
                            "border-b border-slate-200 dark:border-[#1f2937]",
                          isActivePeriod
                            ? "bg-primary/10 font-semibold text-primary dark:bg-primary/20"
                            : "bg-white font-medium text-slate-500 hover:bg-slate-50 dark:bg-[#0d1117] dark:text-slate-400 dark:hover:bg-[#161b22]",
                        )}
                      >
                        {period}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Compact Quick Presets */}
            {presets.length > 0 && (
              <div className="flex flex-wrap gap-1.5 border-t border-slate-100 pt-3 dark:border-[#1f2937]">
                {presets.map((preset) => {
                  const normalizedPreset = normalizeTimeInput(preset, preset);
                  const isActive =
                    Boolean(currentValue) && currentValue === normalizedPreset;

                  return (
                    <button
                      key={preset}
                      type="button"
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => handlePresetClick(preset)}
                      className={cn(
                        "rounded-md px-2 py-1 text-xs font-medium transition-colors",
                        "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40",
                        isActive
                          ? "bg-primary text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-[#0d1117] dark:text-slate-300 dark:hover:bg-[#1f2937]",
                      )}
                    >
                      {formatTimeDisplay(normalizedPreset, format)}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Footer Actions */}
            <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-[#1f2937]">
              <button
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                onClick={handleNow}
                className={cn(
                  "inline-flex items-center justify-center rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-primary transition-colors",
                  "hover:bg-primary/10 dark:bg-[#1f2937] dark:hover:bg-primary/20",
                  "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40",
                )}
              >
                Now
              </button>

              <div className="flex items-center gap-1.5">
                {clearable && currentValue && (
                  <button
                    type="button"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={handleClear}
                    className={cn(
                      "inline-flex items-center justify-center rounded-lg px-2.5 py-1.5 text-xs font-medium text-primary transition-colors",
                      "hover:bg-primary/10 dark:hover:bg-primary/20",
                      "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40",
                    )}
                  >
                    Clear
                  </button>
                )}

                <button
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={handleDone}
                  className={cn(
                    "inline-flex items-center justify-center rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white transition-colors",
                    "hover:bg-primary/90",
                    "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40",
                  )}
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </AdaptivePopover>

        {description && !error && (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {description}
          </p>
        )}
        {error && (
          <p className="text-xs text-red-500 dark:text-red-400">{error}</p>
        )}
      </div>
    );
  },
);
