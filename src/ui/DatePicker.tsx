"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type InputHTMLAttributes,
} from "react";
import { cn } from "@/shared/utils/cn";
import { AdaptivePopover } from "./AdaptivePopover";
import {
  Calendar,
  type CalendarMode,
  type CalendarProps,
  type CalendarSelected,
  type CalendarWeekStartsOn,
} from "./Calendar";

// ─── Types ────────────────────────────────────────────────────────────────────

export type DatePickerSize = "sm" | "md" | "lg";

export interface DatePickerProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    "type" | "value" | "onChange" | "defaultValue" | "size"
  > {
  label?: string;
  description?: string;
  error?: string;
  size?: DatePickerSize;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  mode?: CalendarMode;
  placeholder?: string;
  fromDate?: Date;
  toDate?: Date;
  fromYear?: number;
  toYear?: number;
  disabledDates?: CalendarProps["disabled"];
  weekStartsOn?: CalendarWeekStartsOn;
  clearable?: boolean;
  showFooterActions?: boolean;
  mobileTitle?: string;
}

// ─── Date Parsing & Formatting ────────────────────────────────────────────────

function parseIsoDate(raw: string): Date | undefined {
  const trimmed = raw.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) return undefined;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  const date = new Date(y, m - 1, d);
  if (
    Number.isNaN(date.getTime()) ||
    date.getFullYear() !== y ||
    date.getMonth() !== m - 1 ||
    date.getDate() !== d
  ) {
    return undefined;
  }
  date.setHours(0, 0, 0, 0);
  return date;
}

function dateToString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatSingleDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function parseSelectedValue(
  valueStr: string,
  mode: CalendarMode,
): CalendarSelected | undefined {
  const trimmed = valueStr.trim();
  if (!trimmed) return undefined;

  if (mode === "single") {
    return parseIsoDate(trimmed);
  }

  if (mode === "range") {
    const parts = trimmed.split(/\s*(?:→|to)\s*/);
    const from = parts[0] ? parseIsoDate(parts[0]) : undefined;
    const to = parts[1] ? parseIsoDate(parts[1]) : undefined;
    if (!from) return undefined;
    return to ? { from, to } : { from };
  }

  const dates = trimmed
    .split(",")
    .map((part) => parseIsoDate(part))
    .filter((d): d is Date => d !== undefined);
  return dates.length > 0 ? dates : undefined;
}

function formatDisplayValue(valueStr: string, mode: CalendarMode): string {
  const trimmed = valueStr.trim();
  if (!trimmed) return "";

  if (mode === "single") {
    const parsed = parseIsoDate(trimmed);
    return parsed ? formatSingleDate(parsed) : trimmed;
  }

  if (mode === "range") {
    const parts = trimmed.split(/\s*(?:→|to)\s*/);
    const from = parts[0] ? parseIsoDate(parts[0]) : undefined;
    const to = parts[1] ? parseIsoDate(parts[1]) : undefined;
    if (!from) return trimmed;
    if (to) return `${formatSingleDate(from)} → ${formatSingleDate(to)}`;
    return `${formatSingleDate(from)} → ...`;
  }

  const dates = trimmed
    .split(",")
    .map((part) => parseIsoDate(part))
    .filter((d): d is Date => d !== undefined);
  if (dates.length === 0) return trimmed;
  if (dates.length <= 2) return dates.map(formatSingleDate).join(", ");
  return `${dates.length} dates selected`;
}

function getInitialMonth(selected: CalendarSelected | undefined): Date {
  if (selected instanceof Date) {
    return new Date(selected.getFullYear(), selected.getMonth(), 1);
  }
  if (Array.isArray(selected) && selected[0] instanceof Date) {
    return new Date(selected[0].getFullYear(), selected[0].getMonth(), 1);
  }
  if (selected && typeof selected === "object" && "from" in selected) {
    return new Date(selected.from.getFullYear(), selected.from.getMonth(), 1);
  }
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1);
}

function isDateDisabled(
  target: Date,
  fromDate?: Date,
  toDate?: Date,
  disabledDates?: CalendarProps["disabled"],
): boolean {
  const normalized = new Date(
    target.getFullYear(),
    target.getMonth(),
    target.getDate(),
  );
  if (fromDate) {
    const fromNorm = new Date(
      fromDate.getFullYear(),
      fromDate.getMonth(),
      fromDate.getDate(),
    );
    if (normalized.getTime() < fromNorm.getTime()) return true;
  }
  if (toDate) {
    const toNorm = new Date(
      toDate.getFullYear(),
      toDate.getMonth(),
      toDate.getDate(),
    );
    if (normalized.getTime() > toNorm.getTime()) return true;
  }
  if (!disabledDates) return false;
  const list = Array.isArray(disabledDates) ? disabledDates : [disabledDates];
  for (const entry of list) {
    if (typeof entry === "function") {
      if (entry(normalized)) return true;
    } else if (
      entry.getFullYear() === normalized.getFullYear() &&
      entry.getMonth() === normalized.getMonth() &&
      entry.getDate() === normalized.getDate()
    ) {
      return true;
    }
  }
  return false;
}

const SIZE_CLASSES: Record<
  DatePickerSize,
  {
    trigger: string;
    triggerWithClear: string;
    label: string;
    icon: string;
    clearRight: string;
  }
> = {
  sm: {
    trigger: "h-8 pl-3 pr-9 text-xs",
    triggerWithClear: "pr-14",
    label: "text-xs",
    icon: "h-3.5 w-3.5",
    clearRight: "right-7",
  },
  md: {
    trigger: "h-10 pl-3.5 pr-10 text-sm",
    triggerWithClear: "pr-16",
    label: "text-sm",
    icon: "h-4 w-4",
    clearRight: "right-8",
  },
  lg: {
    trigger: "h-12 pl-4 pr-11 text-base",
    triggerWithClear: "pr-18",
    label: "text-sm",
    icon: "h-4.5 w-4.5",
    clearRight: "right-9",
  },
};

// ─── Component ────────────────────────────────────────────────────────────────

export const DatePicker = forwardRef<HTMLInputElement, DatePickerProps>(
  function DatePickerRoot(
    {
      label,
      description,
      error,
      size = "md",
      value,
      defaultValue,
      onChange,
      mode = "single",
      placeholder = "Pick a date",
      fromDate,
      toDate,
      fromYear,
      toYear,
      disabledDates,
      weekStartsOn = 0,
      clearable = true,
      showFooterActions = true,
      mobileTitle,
      disabled,
      className,
      id,
      name,
      "aria-describedby": ariaDescribedBy,
      "aria-invalid": ariaInvalid,
      ...props
    },
    ref,
  ) {
    const [open, setOpen] = useState(false);
    const [internalValue, setInternalValue] = useState(defaultValue ?? "");
    const triggerContainerRef = useRef<HTMLDivElement>(null);
    const calendarId = useId();

    const isControlled = value !== undefined;
    const currentValue = isControlled ? value : internalValue;

    const calendarSelected = useMemo(
      () => parseSelectedValue(currentValue, mode),
      [currentValue, mode],
    );

    const [viewMonth, setViewMonth] = useState<Date>(() =>
      getInitialMonth(calendarSelected),
    );

    // Sync viewMonth whenever the picker opens so it opens on the selected date's month
    useEffect(() => {
      if (open) {
        setViewMonth(getInitialMonth(calendarSelected));
      }
    }, [open, calendarSelected]);

    const commitValue = useCallback(
      (nextStr: string) => {
        if (!isControlled) setInternalValue(nextStr);
        onChange?.(nextStr);
      },
      [isControlled, onChange],
    );

    const handleSelect = useCallback(
      (selected: CalendarSelected) => {
        let dateStr = "";

        if (mode === "single" && selected instanceof Date) {
          dateStr = dateToString(selected);
        } else if (
          mode === "range" &&
          selected !== null &&
          typeof selected === "object" &&
          "from" in selected
        ) {
          dateStr = selected.to
            ? `${dateToString(selected.from)} → ${dateToString(selected.to)}`
            : dateToString(selected.from);
        } else if (mode === "multiple" && Array.isArray(selected)) {
          dateStr = selected.map(dateToString).join(", ");
        }

        commitValue(dateStr);
        if (mode === "single") {
          setOpen(false);
        }
      },
      [mode, commitValue],
    );

    const handleToday = useCallback(() => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      setViewMonth(new Date(today.getFullYear(), today.getMonth(), 1));

      if (mode === "single") {
        if (!isDateDisabled(today, fromDate, toDate, disabledDates)) {
          commitValue(dateToString(today));
          setOpen(false);
        }
      }
    }, [mode, fromDate, toDate, disabledDates, commitValue]);

    const handleClear = useCallback(() => {
      commitValue("");
      setOpen(false);
    }, [commitValue]);

    const inputId =
      id ?? (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);
    const s = SIZE_CLASSES[size];
    const displayText = formatDisplayValue(currentValue, mode);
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

        <div ref={triggerContainerRef} className="relative flex items-center">
          <button
            id={inputId}
            type="button"
            disabled={disabled}
            aria-expanded={open}
            aria-haspopup="dialog"
            aria-controls={open ? calendarId : undefined}
            aria-describedby={ariaDescribedBy}
            onClick={() => setOpen((prev) => !prev)}
            className={cn(
              "w-full rounded-lg border border-slate-200 bg-white text-left text-slate-900 outline-hidden transition-all",
              s.trigger,
              showInlineClear && s.triggerWithClear,
              "hover:border-slate-300 focus:border-primary focus:ring-2 focus:ring-primary/20",
              "dark:border-[#1f2937] dark:bg-[#0d1117] dark:text-white dark:hover:border-slate-600",
              open && !error && "border-primary ring-2 ring-primary/20 dark:border-primary",
              error &&
                "border-red-400 focus:border-red-400 focus:ring-red-400/20 dark:border-red-500",
              !currentValue && "text-slate-400 dark:text-slate-500",
              disabled && "cursor-not-allowed opacity-50",
            )}
          >
            <span className="block truncate">
              {displayText || placeholder}
            </span>
          </button>

          {showInlineClear && (
            <button
              type="button"
              aria-label="Clear date"
              onClick={(event) => {
                event.stopPropagation();
                commitValue("");
              }}
              className={cn(
                "absolute inline-flex h-6 w-6 items-center justify-center rounded-md text-slate-400 transition-colors",
                s.clearRight,
                "hover:bg-slate-100 hover:text-slate-600",
                "dark:hover:bg-[#1f2937] dark:hover:text-slate-200",
                "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40",
              )}
            >
              <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M12 4L4 12M4 4l8 8"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          )}

          <span
            className="pointer-events-none absolute right-3 flex items-center text-slate-400"
            aria-hidden="true"
          >
            <svg className={s.icon} viewBox="0 0 16 16" fill="none">
              <rect
                x="2"
                y="3"
                width="12"
                height="11"
                rx="2"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <path
                d="M2 6.5H14M5 1.75V4M11 1.75V4"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </span>

          {/* Hidden input for form compatibility + ref forwarding */}
          <input
            ref={ref}
            type="hidden"
            value={currentValue}
            name={name}
            disabled={disabled}
            aria-invalid={Boolean(error) || ariaInvalid}
            {...props}
          />
        </div>

        <AdaptivePopover
          id={calendarId}
          triggerRef={triggerContainerRef}
          open={open}
          onOpenChange={setOpen}
          mobileTitle={mobileTitle ?? label ?? placeholder}
          widthClassName="w-80"
          className="p-3"
        >
          <Calendar
            mode={mode}
            selected={calendarSelected}
            onSelect={handleSelect}
            month={viewMonth}
            onMonthChange={setViewMonth}
            fromDate={fromDate}
            toDate={toDate}
            fromYear={fromYear}
            toYear={toYear}
            disabled={disabledDates}
            weekStartsOn={weekStartsOn}
            className="w-full border-0 bg-transparent p-0 dark:bg-transparent"
          />

          {showFooterActions && (
            <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-[#1f2937]">
              <button
                type="button"
                onClick={handleToday}
                className={cn(
                  "inline-flex items-center justify-center rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors",
                  "hover:bg-slate-50 dark:border-[#1f2937] dark:text-slate-300 dark:hover:bg-[#1f2937]",
                  "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40",
                )}
              >
                Today
              </button>

              <div className="flex items-center gap-2">
                {clearable && currentValue && (
                  <button
                    type="button"
                    onClick={handleClear}
                    className={cn(
                      "inline-flex items-center justify-center rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 transition-colors",
                      "hover:bg-slate-100 hover:text-slate-900",
                      "dark:text-slate-400 dark:hover:bg-[#1f2937] dark:hover:text-white",
                      "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40",
                    )}
                  >
                    Clear
                  </button>
                )}

                {(mode === "range" || mode === "multiple") && (
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className={cn(
                      "inline-flex items-center justify-center rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white transition-colors",
                      "hover:bg-primary/90",
                      "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40",
                    )}
                  >
                    Done
                  </button>
                )}
              </div>
            </div>
          )}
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
