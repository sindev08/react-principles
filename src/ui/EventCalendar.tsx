"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { cn } from "@/shared/utils/cn";

// ─── Types ────────────────────────────────────────────────────────────────────

export type CalendarEventColor =
  | "primary"
  | "success"
  | "warning"
  | "error"
  | "info"
  | "neutral";

export type EventCalendarSize = "sm" | "md" | "lg";
export type EventCalendarWeekStartsOn = 0 | 1;

export interface CalendarEvent {
  id: string;
  date: Date | string;
  title: string;
  color?: CalendarEventColor;
  time?: string;
  badge?: string;
}

export interface EventCalendarProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  month?: Date;
  defaultMonth?: Date;
  onMonthChange?: (month: Date) => void;
  events: CalendarEvent[];
  onEventClick?: (event: CalendarEvent) => void;
  onDayClick?: (date: Date) => void;
  renderEvent?: (event: CalendarEvent) => ReactNode;
  weekStartsOn?: EventCalendarWeekStartsOn;
  maxEventsPerDay?: number;
  size?: EventCalendarSize;
  highlightToday?: boolean;
}

// ─── Constants & Style Maps ───────────────────────────────────────────────────

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const WEEKDAYS_SUNDAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const WEEKDAYS_MONDAY = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

const EVENT_COLOR_CLASSES: Record<
  CalendarEventColor,
  { pill: string; dot: string }
> = {
  primary: {
    pill: "border-primary/25 bg-primary/10 text-primary hover:bg-primary/15 dark:border-primary/35 dark:bg-primary/15 dark:text-primary",
    dot: "bg-primary",
  },
  success: {
    pill: "border-emerald-500/25 bg-emerald-50 text-emerald-700 hover:bg-emerald-100/80 dark:border-emerald-500/30 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-950/60",
    dot: "bg-emerald-500",
  },
  warning: {
    pill: "border-amber-500/25 bg-amber-50 text-amber-700 hover:bg-amber-100/80 dark:border-amber-500/30 dark:bg-amber-950/40 dark:text-amber-300 dark:hover:bg-amber-950/60",
    dot: "bg-amber-500",
  },
  error: {
    pill: "border-red-500/25 bg-red-50 text-red-700 hover:bg-red-100/80 dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-300 dark:hover:bg-red-950/60",
    dot: "bg-red-500",
  },
  info: {
    pill: "border-sky-500/25 bg-sky-50 text-sky-700 hover:bg-sky-100/80 dark:border-sky-500/30 dark:bg-sky-950/40 dark:text-sky-300 dark:hover:bg-sky-950/60",
    dot: "bg-sky-500",
  },
  neutral: {
    pill: "border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200/80 dark:border-[#1f2937] dark:bg-[#1f2937] dark:text-slate-300 dark:hover:bg-slate-800",
    dot: "bg-slate-400 dark:bg-slate-500",
  },
};

const SIZE_CLASSES: Record<
  EventCalendarSize,
  {
    headerTitle: string;
    cellMinHeight: string;
    cellPadding: string;
    dayNumber: string;
    pillText: string;
  }
> = {
  sm: {
    headerTitle: "text-base",
    cellMinHeight: "min-h-22",
    cellPadding: "p-1.5",
    dayNumber: "text-[11px]",
    pillText: "text-[10px] px-1.5 py-0.5",
  },
  md: {
    headerTitle: "text-lg",
    cellMinHeight: "min-h-28",
    cellPadding: "p-2",
    dayNumber: "text-xs",
    pillText: "text-[11px] px-1.5 py-1",
  },
  lg: {
    headerTitle: "text-xl",
    cellMinHeight: "min-h-36",
    cellPadding: "p-2.5",
    dayNumber: "text-sm",
    pillText: "text-xs px-2 py-1",
  },
};

// ─── Date Helpers ─────────────────────────────────────────────────────────────

function parseEventDate(value: Date | string): Date | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (dateOnlyMatch) {
    const year = Number(dateOnlyMatch[1]);
    const month = Number(dateOnlyMatch[2]) - 1;
    const day = Number(dateOnlyMatch[3]);
    return new Date(year, month, day);
  }
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function startOfMonthDate(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

// ─── Icons ────────────────────────────────────────────────────────────────────

function ChevronLeftIcon() {
  return (
    <svg
      className="h-4 w-4"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M10 12L6 8l4-4"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg
      className="h-4 w-4"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M6 12l4-4-4-4"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      className="h-3.5 w-3.5"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4 4l8 8M12 4l-8 8"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

export function EventCalendar({
  month: controlledMonth,
  defaultMonth,
  onMonthChange,
  events,
  onEventClick,
  onDayClick,
  renderEvent,
  weekStartsOn = 0,
  maxEventsPerDay = 3,
  size = "md",
  highlightToday = true,
  className,
  ...props
}: EventCalendarProps) {
  const [uncontrolledMonth, setUncontrolledMonth] = useState<Date>(() =>
    startOfMonthDate(defaultMonth ?? new Date()),
  );
  const [expandedDayKey, setExpandedDayKey] = useState<string | null>(null);

  const activeMonth = useMemo(
    () =>
      controlledMonth
        ? startOfMonthDate(controlledMonth)
        : uncontrolledMonth,
    [controlledMonth, uncontrolledMonth],
  );

  const setMonth = useCallback(
    (next: Date) => {
      const normalized = startOfMonthDate(next);
      setExpandedDayKey(null);
      if (!controlledMonth) {
        setUncontrolledMonth(normalized);
      }
      onMonthChange?.(normalized);
    },
    [controlledMonth, onMonthChange],
  );

  useEffect(() => {
    if (!expandedDayKey) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setExpandedDayKey(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [expandedDayKey]);

  const year = activeMonth.getFullYear();
  const monthIndex = activeMonth.getMonth();

  const weekdayLabels =
    weekStartsOn === 1 ? WEEKDAYS_MONDAY : WEEKDAYS_SUNDAY;

  const calendarCells = useMemo(() => {
    const firstDayOfMonth = new Date(year, monthIndex, 1);
    const lastDayOfMonth = new Date(year, monthIndex + 1, 0);
    const rawDay = firstDayOfMonth.getDay();
    const leadingDays =
      weekStartsOn === 1 ? (rawDay === 0 ? 6 : rawDay - 1) : rawDay;

    const daysInMonth = lastDayOfMonth.getDate();
    const daysInPrevMonth = new Date(year, monthIndex, 0).getDate();

    const cells: Array<{ date: Date; isCurrentMonth: boolean; key: string }> =
      [];

    for (let i = leadingDays - 1; i >= 0; i--) {
      const d = new Date(year, monthIndex - 1, daysInPrevMonth - i);
      cells.push({
        date: d,
        isCurrentMonth: false,
        key: formatDateKey(d),
      });
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const d = new Date(year, monthIndex, day);
      cells.push({
        date: d,
        isCurrentMonth: true,
        key: formatDateKey(d),
      });
    }

    const totalCells = cells.length <= 35 ? 35 : 42;
    const trailingDays = totalCells - cells.length;
    for (let day = 1; day <= trailingDays; day++) {
      const d = new Date(year, monthIndex + 1, day);
      cells.push({
        date: d,
        isCurrentMonth: false,
        key: formatDateKey(d),
      });
    }

    return cells;
  }, [monthIndex, weekStartsOn, year]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    for (const event of events) {
      const parsed = parseEventDate(event.date);
      if (!parsed) continue;
      const key = formatDateKey(parsed);
      const list = map.get(key) ?? [];
      list.push(event);
      map.set(key, list);
    }
    return map;
  }, [events]);

  const monthEventCount = useMemo(() => {
    let count = 0;
    for (const event of events) {
      const parsed = parseEventDate(event.date);
      if (
        parsed?.getFullYear() === year &&
        parsed.getMonth() === monthIndex
      ) {
        count += 1;
      }
    }
    return count;
  }, [events, monthIndex, year]);

  const todayKey = useMemo(() => formatDateKey(new Date()), []);
  const tokens = SIZE_CLASSES[size];

  const renderEventPill = (event: CalendarEvent) => {
    if (renderEvent) {
      return (
        <div
          key={event.id}
          onClick={(e) => {
            e.stopPropagation();
            onEventClick?.(event);
          }}
        >
          {renderEvent(event)}
        </div>
      );
    }

    const palette = EVENT_COLOR_CLASSES[event.color ?? "primary"];

    return (
      <button
        key={event.id}
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onEventClick?.(event);
        }}
        className={cn(
          "flex w-full items-center gap-1.5 rounded-md border text-left transition-colors",
          "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40",
          tokens.pillText,
          palette.pill,
        )}
      >
        <span
          className={cn("h-1.5 w-1.5 shrink-0 rounded-full", palette.dot)}
          aria-hidden="true"
        />
        {event.time && (
          <span className="shrink-0 font-mono text-[10px] opacity-75">
            {event.time}
          </span>
        )}
        <span className="min-w-0 flex-1 truncate font-medium">
          {event.title}
        </span>
        {event.badge && (
          <span className="shrink-0 rounded bg-black/5 px-1 py-0.25 text-[9px] font-semibold uppercase dark:bg-white/10">
            {event.badge}
          </span>
        )}
      </button>
    );
  };

  return (
    <div
      role="region"
      aria-label={`${MONTH_NAMES[monthIndex]} ${year} event calendar`}
      {...props}
      className={cn(
        "flex w-full flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs select-none dark:border-[#1f2937] dark:bg-[#161b22]",
        className,
      )}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-3 dark:border-[#1f2937]">
        <div className="flex items-center gap-2.5">
          <h2
            className={cn(
              "font-bold tracking-tight text-slate-900 dark:text-white",
              tokens.headerTitle,
            )}
          >
            {MONTH_NAMES[monthIndex]} {year}
          </h2>
          <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:border-[#1f2937] dark:bg-[#0d1117] dark:text-slate-300">
            {monthEventCount} {monthEventCount === 1 ? "event" : "events"}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMonth(new Date())}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40 dark:border-[#1f2937] dark:bg-[#0d1117] dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Today
          </button>
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Previous month"
              onClick={() => setMonth(new Date(year, monthIndex - 1, 1))}
              className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40 dark:border-[#1f2937] dark:bg-[#0d1117] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <ChevronLeftIcon />
            </button>
            <button
              type="button"
              aria-label="Next month"
              onClick={() => setMonth(new Date(year, monthIndex + 1, 1))}
              className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40 dark:border-[#1f2937] dark:bg-[#0d1117] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <ChevronRightIcon />
            </button>
          </div>
        </div>
      </div>

      {/* Scrollable 7-column Grid */}
      <div className="overflow-x-auto pb-1">
        <div className="min-w-[600px]">
          {/* Weekday Header */}
          <div className="mb-1.5 grid grid-cols-7 gap-1.5 text-center text-xs font-semibold text-slate-500 dark:text-slate-400">
            {weekdayLabels.map((label) => (
              <div key={label} className="py-1">
                {label}
              </div>
            ))}
          </div>

          {/* Days Grid */}
          <div role="grid" className="grid grid-cols-7 gap-1.5">
            {calendarCells.map((cell) => {
              const dayEvents = eventsByDate.get(cell.key) ?? [];
              const isToday = highlightToday && cell.key === todayKey;
              const visibleEvents = dayEvents.slice(0, maxEventsPerDay);
              const overflowCount = Math.max(
                0,
                dayEvents.length - visibleEvents.length,
              );
              const isExpanded = expandedDayKey === cell.key;

              return (
                <div
                  key={cell.key}
                  role="gridcell"
                  data-date={cell.key}
                  onClick={onDayClick ? () => onDayClick(cell.date) : undefined}
                  className={cn(
                    "relative flex flex-col rounded-xl border transition-colors",
                    tokens.cellMinHeight,
                    tokens.cellPadding,
                    onDayClick && "cursor-pointer",
                    isToday
                      ? "border-primary/60 bg-primary/5 ring-1 ring-primary/25 dark:bg-primary/10"
                      : cell.isCurrentMonth
                        ? "border-slate-200/90 bg-white hover:border-slate-300 dark:border-[#1f2937] dark:bg-[#0d1117] dark:hover:border-slate-700"
                        : "border-slate-100 bg-slate-50/70 opacity-50 dark:border-[#1f2937]/60 dark:bg-[#0d1117]/40",
                  )}
                >
                  {/* Day Number Header */}
                  <div className="mb-1.5 flex items-center justify-between gap-1">
                    {onDayClick ? (
                      <button
                        type="button"
                        aria-label={`Select ${cell.key}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onDayClick(cell.date);
                        }}
                        className={cn(
                          "flex h-6 w-6 items-center justify-center rounded-full font-semibold transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40",
                          tokens.dayNumber,
                          isToday
                            ? "bg-primary text-white"
                            : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-[#1f2937]",
                        )}
                      >
                        {cell.date.getDate()}
                      </button>
                    ) : (
                      <span
                        className={cn(
                          "flex h-6 w-6 items-center justify-center rounded-full font-semibold",
                          tokens.dayNumber,
                          isToday
                            ? "bg-primary text-white"
                            : "text-slate-700 dark:text-slate-300",
                        )}
                      >
                        {cell.date.getDate()}
                      </span>
                    )}
                  </div>

                  {/* Events List */}
                  <div className="flex flex-1 flex-col gap-1">
                    {visibleEvents.map((event) => renderEventPill(event))}

                    {overflowCount > 0 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setExpandedDayKey((prev) =>
                            prev === cell.key ? null : cell.key,
                          );
                        }}
                        className="mt-auto rounded-md px-1.5 py-0.5 text-left text-[11px] font-semibold text-primary transition-colors hover:bg-primary/10 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40"
                      >
                        +{overflowCount} more
                      </button>
                    )}
                  </div>

                  {/* Overflow Popover */}
                  {isExpanded && (
                    <div
                      role="dialog"
                      aria-label={`Events for ${cell.key}`}
                      onClick={(e) => e.stopPropagation()}
                      className="absolute top-1 right-1 left-1 z-30 flex flex-col gap-1.5 rounded-xl border border-slate-200 bg-white p-2.5 shadow-lg dark:border-[#1f2937] dark:bg-[#161b22]"
                    >
                      <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-1.5 dark:border-[#1f2937]">
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          {(MONTH_NAMES[cell.date.getMonth()] ?? "").slice(0, 3)}{" "}
                          {cell.date.getDate()}
                        </span>
                        <button
                          type="button"
                          aria-label="Close day events"
                          onClick={() => setExpandedDayKey(null)}
                          className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-[#1f2937] dark:hover:text-slate-200"
                        >
                          <CloseIcon />
                        </button>
                      </div>
                      <div className="flex max-h-44 flex-col gap-1 overflow-y-auto">
                        {dayEvents.map((event) => renderEventPill(event))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
