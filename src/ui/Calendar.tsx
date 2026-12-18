"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
} from "react";
import { cn } from "@/shared/utils/cn";

// ─── Types ────────────────────────────────────────────────────────────────────

export type CalendarMode = "single" | "range" | "multiple";
export type CalendarCaptionLayout = "buttons" | "label";
export type CalendarWeekStartsOn = 0 | 1;

export interface DateRange {
  from: Date;
  to?: Date;
}

export type CalendarSelected = Date | DateRange | Date[];

export type DisabledDate = Date | ((date: Date) => boolean);

export interface CalendarProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "onSelect"> {
  mode?: CalendarMode;
  selected?: CalendarSelected;
  defaultSelected?: CalendarSelected;
  onSelect?: (date: CalendarSelected) => void;
  defaultMonth?: Date;
  month?: Date;
  onMonthChange?: (month: Date) => void;
  disabled?: DisabledDate | DisabledDate[];
  fromDate?: Date;
  toDate?: Date;
  fromYear?: number;
  toYear?: number;
  captionLayout?: CalendarCaptionLayout;
  weekStartsOn?: CalendarWeekStartsOn;
  showOutsideDays?: boolean;
}

// ─── Date Utilities ───────────────────────────────────────────────────────────

function normalizeDate(d: Date): Date {
  const result = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  result.setHours(0, 0, 0, 0);
  return result;
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function isBefore(a: Date, b: Date): boolean {
  return normalizeDate(a).getTime() < normalizeDate(b).getTime();
}

function isAfter(a: Date, b: Date): boolean {
  return isBefore(b, a);
}

function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function endOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0);
}

function addMonthsClamped(date: Date, months: number): Date {
  const targetMonthStart = new Date(date.getFullYear(), date.getMonth() + months, 1);
  const maxDay = endOfMonth(targetMonthStart).getDate();
  const clampedDay = Math.min(date.getDate(), maxDay);
  return new Date(
    targetMonthStart.getFullYear(),
    targetMonthStart.getMonth(),
    clampedDay,
  );
}

function extractAnchorDate(selected?: CalendarSelected): Date | undefined {
  if (!selected) return undefined;
  if (selected instanceof Date && !Number.isNaN(selected.getTime())) {
    return normalizeDate(selected);
  }
  if (Array.isArray(selected)) {
    const first = selected[0];
    return first instanceof Date && !Number.isNaN(first.getTime())
      ? normalizeDate(first)
      : undefined;
  }
  if (typeof selected === "object" && "from" in selected) {
    return selected.from instanceof Date && !Number.isNaN(selected.from.getTime())
      ? normalizeDate(selected.from)
      : undefined;
  }
  return undefined;
}

// ─── Grid Types & Constants ───────────────────────────────────────────────────

interface CalendarDay {
  date: Date;
  dayOfMonth: number;
  isCurrentMonth: boolean;
  isSelected: boolean;
  isToday: boolean;
  isDisabled: boolean;
  isInRange: boolean;
  isRangeStart: boolean;
  isRangeEnd: boolean;
}

type RangeState = "none" | "start" | "end";
type PickerView = "days" | "months" | "years";

const WEEKDAYS_SUNDAY = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] as const;
const WEEKDAYS_MONDAY = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"] as const;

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

const SHORT_MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

// ─── Grid Builder ─────────────────────────────────────────────────────────────

function buildCalendarGrid(
  viewMonth: Date,
  mode: CalendarMode,
  selected: CalendarSelected | undefined,
  disabledDates: DisabledDate[],
  fromDate: Date | undefined,
  toDate: Date | undefined,
  showOutsideDays: boolean,
  weekStartsOn: CalendarWeekStartsOn,
): CalendarDay[] {
  const today = normalizeDate(new Date());
  const first = startOfMonth(viewMonth);
  const startDow =
    weekStartsOn === 1 ? (first.getDay() + 6) % 7 : first.getDay();

  const gridStart = new Date(first);
  gridStart.setDate(gridStart.getDate() - startDow);

  const days: CalendarDay[] = [];
  const totalCells = 42;

  for (let i = 0; i < totalCells; i++) {
    const date = new Date(gridStart);
    date.setDate(date.getDate() + i);
    const normalized = normalizeDate(date);
    const isCurrentMonth =
      normalized.getMonth() === viewMonth.getMonth() &&
      normalized.getFullYear() === viewMonth.getFullYear();

    if (!showOutsideDays && !isCurrentMonth) continue;

    let isSelected = false;
    let isInRange = false;
    let isRangeStart = false;
    let isRangeEnd = false;

    if (mode === "single" && selected instanceof Date) {
      isSelected = isSameDay(normalized, selected);
    } else if (
      mode === "range" &&
      selected !== undefined &&
      selected !== null &&
      typeof selected === "object" &&
      "from" in selected
    ) {
      const from = normalizeDate(selected.from);
      const to = selected.to ? normalizeDate(selected.to) : undefined;
      isRangeStart = isSameDay(normalized, from);
      isRangeEnd = to !== undefined && isSameDay(normalized, to);
      isSelected = isRangeStart || isRangeEnd;
      if (to !== undefined) {
        isInRange = isAfter(normalized, from) && isBefore(normalized, to);
      }
    } else if (mode === "multiple" && Array.isArray(selected)) {
      isSelected = selected.some((d) => isSameDay(normalized, d));
    }

    let isDisabled = false;
    if (fromDate && isBefore(normalized, fromDate)) isDisabled = true;
    if (toDate && isAfter(normalized, toDate)) isDisabled = true;
    for (const dd of disabledDates) {
      if (typeof dd === "function") {
        if (dd(normalized)) {
          isDisabled = true;
          break;
        }
      } else if (isSameDay(normalized, dd)) {
        isDisabled = true;
        break;
      }
    }

    days.push({
      date: normalized,
      dayOfMonth: normalized.getDate(),
      isCurrentMonth,
      isSelected,
      isToday: isSameDay(normalized, today),
      isDisabled,
      isInRange,
      isRangeStart,
      isRangeEnd,
    });
  }

  return days;
}

// ─── Selection Handlers ───────────────────────────────────────────────────────

function handleSingleClick(date: Date): Date {
  return date;
}

function handleMultipleClick(
  date: Date,
  current: CalendarSelected | undefined,
): Date[] {
  const arr = Array.isArray(current) ? [...current] : [];
  const idx = arr.findIndex((d) => isSameDay(d, date));
  if (idx >= 0) {
    arr.splice(idx, 1);
  } else {
    arr.push(date);
    arr.sort((a, b) => a.getTime() - b.getTime());
  }
  return arr;
}

function handleRangeClick(
  date: Date,
  current: CalendarSelected | undefined,
  rangeState: RangeState,
): { next: DateRange; newState: RangeState } {
  const hasIncompleteRange =
    current !== undefined &&
    current !== null &&
    typeof current === "object" &&
    "from" in current &&
    current.to === undefined;

  if (rangeState === "none" || rangeState === "end" || !hasIncompleteRange) {
    return { next: { from: date }, newState: "start" };
  }

  const from = normalizeDate(current.from);
  const to = normalizeDate(date);
  if (isBefore(to, from)) {
    return { next: { from: to, to: from }, newState: "end" };
  }
  return { next: { from, to }, newState: "end" };
}

// ─── Calendar Component ───────────────────────────────────────────────────────

export const Calendar = forwardRef<HTMLDivElement, CalendarProps>(
  function Calendar(
    {
      mode = "single",
      selected: controlledSelected,
      defaultSelected,
      onSelect,
      defaultMonth,
      month: controlledMonth,
      onMonthChange,
      disabled,
      fromDate,
      toDate,
      fromYear,
      toYear,
      captionLayout = "buttons",
      weekStartsOn = 0,
      showOutsideDays = true,
      className,
      ...props
    },
    ref,
  ) {
    const gridRef = useRef<HTMLDivElement>(null);
    const activeYearRef = useRef<HTMLButtonElement>(null);

    const initialBaseDate =
      controlledMonth ??
      defaultMonth ??
      extractAnchorDate(controlledSelected ?? defaultSelected) ??
      new Date();

    const [internalViewMonth, setInternalViewMonth] = useState<Date>(() =>
      startOfMonth(initialBaseDate),
    );
    const [internalSelected, setInternalSelected] = useState<
      CalendarSelected | undefined
    >(defaultSelected);
    const [focusedDate, setFocusedDate] = useState<Date>(() =>
      normalizeDate(initialBaseDate),
    );
    const [rangeState, setRangeState] = useState<RangeState>("none");
    const [pickerView, setPickerView] = useState<PickerView>("days");

    const isControlled = controlledSelected !== undefined;
    const currentSelected = isControlled ? controlledSelected : internalSelected;

    const isMonthControlled = controlledMonth !== undefined;
    const viewMonth = isMonthControlled
      ? startOfMonth(controlledMonth)
      : internalViewMonth;

    const updateViewMonth = useCallback(
      (nextMonth: Date) => {
        const normalizedMonth = startOfMonth(nextMonth);
        if (!isMonthControlled) {
          setInternalViewMonth(normalizedMonth);
        }
        onMonthChange?.(normalizedMonth);
      },
      [isMonthControlled, onMonthChange],
    );

    const disabledDates: DisabledDate[] = useMemo(() => {
      if (!disabled) return [];
      return Array.isArray(disabled) ? disabled : [disabled];
    }, [disabled]);

    const days = useMemo(
      () =>
        buildCalendarGrid(
          viewMonth,
          mode,
          currentSelected,
          disabledDates,
          fromDate,
          toDate,
          showOutsideDays,
          weekStartsOn,
        ),
      [
        viewMonth,
        mode,
        currentSelected,
        disabledDates,
        fromDate,
        toDate,
        showOutsideDays,
        weekStartsOn,
      ],
    );

    const yearList = useMemo(() => {
      const currentYear = new Date().getFullYear();
      const startYr = fromYear ?? currentYear - 100;
      const endYr = toYear ?? currentYear + 20;
      const minYr = Math.min(startYr, endYr, viewMonth.getFullYear());
      const maxYr = Math.max(startYr, endYr, viewMonth.getFullYear());
      const list: number[] = [];
      for (let yr = minYr; yr <= maxYr; yr++) {
        list.push(yr);
      }
      return list;
    }, [fromYear, toYear, viewMonth]);

    // Sync focused date when selected changes externally
    const prevSelectedRef = useRef(currentSelected);
    useEffect(() => {
      if (prevSelectedRef.current === currentSelected) return;
      prevSelectedRef.current = currentSelected;
      if (mode === "single" && currentSelected instanceof Date) {
        setFocusedDate(normalizeDate(currentSelected));
      } else if (currentSelected === undefined) {
        setRangeState("none");
      }
    }, [currentSelected, mode]);

    // Auto-scroll active year into view when year picker opens
    useEffect(() => {
      if (pickerView === "years") {
        activeYearRef.current?.scrollIntoView?.({ block: "center" });
      }
    }, [pickerView]);

    const goToPreviousMonth = useCallback(() => {
      if (pickerView === "months") {
        updateViewMonth(new Date(viewMonth.getFullYear() - 1, viewMonth.getMonth(), 1));
      } else if (pickerView === "years") {
        updateViewMonth(new Date(viewMonth.getFullYear() - 12, viewMonth.getMonth(), 1));
      } else {
        updateViewMonth(addMonthsClamped(viewMonth, -1));
      }
    }, [pickerView, updateViewMonth, viewMonth]);

    const goToNextMonth = useCallback(() => {
      if (pickerView === "months") {
        updateViewMonth(new Date(viewMonth.getFullYear() + 1, viewMonth.getMonth(), 1));
      } else if (pickerView === "years") {
        updateViewMonth(new Date(viewMonth.getFullYear() + 12, viewMonth.getMonth(), 1));
      } else {
        updateViewMonth(addMonthsClamped(viewMonth, 1));
      }
    }, [pickerView, updateViewMonth, viewMonth]);

    const handleDayClick = useCallback(
      (day: CalendarDay) => {
        if (day.isDisabled) return;

        let next: CalendarSelected;
        if (mode === "single") {
          next = handleSingleClick(day.date);
        } else if (mode === "multiple") {
          next = handleMultipleClick(day.date, currentSelected);
        } else {
          const result = handleRangeClick(day.date, currentSelected, rangeState);
          setRangeState(result.newState);
          next = result.next;
        }

        if (!isControlled) setInternalSelected(next);
        onSelect?.(next);
        setFocusedDate(day.date);
      },
      [mode, currentSelected, rangeState, isControlled, onSelect],
    );

    const handleKeyDown = useCallback(
      (event: KeyboardEvent<HTMLDivElement>) => {
        let nextDate = new Date(focusedDate);
        let handled = true;

        switch (event.key) {
          case "ArrowRight":
            nextDate.setDate(nextDate.getDate() + 1);
            break;
          case "ArrowLeft":
            nextDate.setDate(nextDate.getDate() - 1);
            break;
          case "ArrowDown":
            nextDate.setDate(nextDate.getDate() + 7);
            break;
          case "ArrowUp":
            nextDate.setDate(nextDate.getDate() - 7);
            break;
          case "PageDown":
            nextDate = addMonthsClamped(nextDate, 1);
            updateViewMonth(addMonthsClamped(viewMonth, 1));
            break;
          case "PageUp":
            nextDate = addMonthsClamped(nextDate, -1);
            updateViewMonth(addMonthsClamped(viewMonth, -1));
            break;
          case "Home":
            nextDate = startOfMonth(viewMonth);
            break;
          case "End":
            nextDate = endOfMonth(viewMonth);
            break;
          case "Enter":
          case " ": {
            event.preventDefault();
            const day = days.find((d) => isSameDay(d.date, focusedDate));
            if (day && !day.isDisabled) handleDayClick(day);
            return;
          }
          default:
            handled = false;
        }

        if (!handled) return;
        event.preventDefault();

        nextDate = normalizeDate(nextDate);
        setFocusedDate(nextDate);

        if (
          nextDate.getMonth() !== viewMonth.getMonth() ||
          nextDate.getFullYear() !== viewMonth.getFullYear()
        ) {
          updateViewMonth(startOfMonth(nextDate));
        }

        const key = `${nextDate.getFullYear()}-${nextDate.getMonth()}-${nextDate.getDate()}`;
        const selector = `[data-calendar-day="${key}"]`;
        const immediate = gridRef.current?.querySelector<HTMLElement>(selector);
        if (immediate) {
          immediate.focus();
        } else {
          requestAnimationFrame(() => {
            gridRef.current?.querySelector<HTMLElement>(selector)?.focus();
          });
        }
      },
      [focusedDate, viewMonth, updateViewMonth, days, handleDayClick],
    );

    const isMonthDisabled = useCallback(
      (monthIdx: number) => {
        const year = viewMonth.getFullYear();
        const monthStart = new Date(year, monthIdx, 1);
        const monthEnd = endOfMonth(monthStart);
        if (fromDate && isBefore(monthEnd, fromDate)) return true;
        if (toDate && isAfter(monthStart, toDate)) return true;
        return false;
      },
      [viewMonth, fromDate, toDate],
    );

    const isYearDisabled = useCallback(
      (year: number) => {
        if (fromDate && year < fromDate.getFullYear()) return true;
        if (toDate && year > toDate.getFullYear()) return true;
        return false;
      },
      [fromDate, toDate],
    );

    const activeMonthName = MONTH_NAMES[viewMonth.getMonth()] ?? "January";
    const activeYear = viewMonth.getFullYear();
    const monthLabel = `${activeMonthName} ${activeYear}`;
    const weekdays = weekStartsOn === 1 ? WEEKDAYS_MONDAY : WEEKDAYS_SUNDAY;
    const today = normalizeDate(new Date());

    return (
      <div
        ref={ref}
        className={cn(
          "inline-flex flex-col rounded-xl border border-slate-200 bg-white p-4",
          "dark:border-[#1f2937] dark:bg-[#161b22]",
          className,
        )}
        {...props}
      >
        {/* Header: Previous + Month/Year Caption + Next */}
        <div className="mb-3 flex items-center justify-between gap-1">
          <button
            type="button"
            onClick={goToPreviousMonth}
            className={cn(
              "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors",
              "hover:bg-slate-100 hover:text-slate-900",
              "dark:text-slate-400 dark:hover:bg-[#1f2937] dark:hover:text-white",
              "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40",
            )}
            aria-label="Previous month"
          >
            <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M10 12L6 8L10 4"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          {captionLayout === "label" ? (
            <span className="text-sm font-semibold text-slate-900 dark:text-white">
              {monthLabel}
            </span>
          ) : (
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-expanded={pickerView === "months"}
                onClick={() =>
                  setPickerView((prev) => (prev === "months" ? "days" : "months"))
                }
                className={cn(
                  "inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-sm font-semibold text-slate-900 transition-colors",
                  "hover:bg-slate-100 dark:text-white dark:hover:bg-[#1f2937]",
                  "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40",
                  pickerView === "months" && "bg-slate-100 dark:bg-[#1f2937]",
                )}
              >
                <span>{activeMonthName}</span>
                <svg
                  className={cn(
                    "h-3.5 w-3.5 text-slate-400 transition-transform duration-150",
                    pickerView === "months" && "rotate-180 text-primary",
                  )}
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M4.5 6.5L8 10L11.5 6.5"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>

              <button
                type="button"
                aria-expanded={pickerView === "years"}
                onClick={() =>
                  setPickerView((prev) => (prev === "years" ? "days" : "years"))
                }
                className={cn(
                  "inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-sm font-semibold text-slate-900 transition-colors",
                  "hover:bg-slate-100 dark:text-white dark:hover:bg-[#1f2937]",
                  "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40",
                  pickerView === "years" && "bg-slate-100 dark:bg-[#1f2937]",
                )}
              >
                <span>{activeYear}</span>
                <svg
                  className={cn(
                    "h-3.5 w-3.5 text-slate-400 transition-transform duration-150",
                    pickerView === "years" && "rotate-180 text-primary",
                  )}
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M4.5 6.5L8 10L11.5 6.5"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={goToNextMonth}
            className={cn(
              "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors",
              "hover:bg-slate-100 hover:text-slate-900",
              "dark:text-slate-400 dark:hover:bg-[#1f2937] dark:hover:text-white",
              "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40",
            )}
            aria-label="Next month"
          >
            <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M6 12L10 8L6 4"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>

        {/* View 1: Month Grid (3x4) */}
        {pickerView === "months" && (
          <div
            role="listbox"
            aria-label="Select month"
            className="grid grid-cols-3 gap-1.5 py-1"
          >
            {SHORT_MONTH_NAMES.map((shortName, idx) => {
              const fullName = MONTH_NAMES[idx] ?? shortName;
              const isSelectedMonth = idx === viewMonth.getMonth();
              const isCurrentCalendarMonth =
                idx === today.getMonth() && activeYear === today.getFullYear();
              const disabledMonth = isMonthDisabled(idx);

              return (
                <button
                  key={shortName}
                  type="button"
                  role="option"
                  aria-label={fullName}
                  aria-selected={isSelectedMonth}
                  disabled={disabledMonth}
                  onClick={() => {
                    updateViewMonth(new Date(activeYear, idx, 1));
                    setFocusedDate(new Date(activeYear, idx, 1));
                    setPickerView("days");
                  }}
                  className={cn(
                    "flex h-10 items-center justify-center rounded-lg text-sm font-medium transition-colors",
                    "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40",
                    !isSelectedMonth &&
                      !disabledMonth &&
                      "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-[#1f2937]",
                    isCurrentCalendarMonth &&
                      !isSelectedMonth &&
                      "font-bold text-primary",
                    isSelectedMonth &&
                      "bg-primary font-semibold text-white hover:bg-primary/90",
                    disabledMonth &&
                      "cursor-not-allowed text-slate-300 opacity-50 dark:text-slate-600",
                  )}
                >
                  {shortName}
                </button>
              );
            })}
          </div>
        )}

        {/* View 2: Scrollable Year Grid */}
        {pickerView === "years" && (
          <div
            role="listbox"
            aria-label="Select year"
            className="grid max-h-56 grid-cols-4 gap-1.5 overflow-y-auto py-1 pr-1"
          >
            {yearList.map((yr) => {
              const isSelectedYear = yr === activeYear;
              const isCurrentCalendarYear = yr === today.getFullYear();
              const disabledYear = isYearDisabled(yr);

              return (
                <button
                  key={yr}
                  ref={isSelectedYear ? activeYearRef : undefined}
                  type="button"
                  role="option"
                  aria-selected={isSelectedYear}
                  disabled={disabledYear}
                  onClick={() => {
                    updateViewMonth(new Date(yr, viewMonth.getMonth(), 1));
                    setFocusedDate(new Date(yr, viewMonth.getMonth(), 1));
                    setPickerView("days");
                  }}
                  className={cn(
                    "flex h-9 items-center justify-center rounded-lg text-sm font-medium transition-colors",
                    "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40",
                    !isSelectedYear &&
                      !disabledYear &&
                      "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-[#1f2937]",
                    isCurrentCalendarYear &&
                      !isSelectedYear &&
                      "font-bold text-primary",
                    isSelectedYear &&
                      "bg-primary font-semibold text-white hover:bg-primary/90",
                    disabledYear &&
                      "cursor-not-allowed text-slate-300 opacity-50 dark:text-slate-600",
                  )}
                >
                  {yr}
                </button>
              );
            })}
          </div>
        )}

        {/* View 3: Weekday Headers + Day Grid */}
        {pickerView === "days" && (
          <>
            <div className="mb-2 grid grid-cols-7">
              {weekdays.map((day) => (
                <div
                  key={day}
                  className="flex h-8 items-center justify-center text-xs font-medium text-slate-500 dark:text-slate-400"
                >
                  {day}
                </div>
              ))}
            </div>

            <div
              ref={gridRef}
              role="grid"
              aria-label={monthLabel}
              className="grid grid-cols-7"
              onKeyDown={handleKeyDown}
            >
              {days.map((day) => (
                <button
                  key={day.date.toISOString()}
                  type="button"
                  role="gridcell"
                  data-calendar-day={`${day.date.getFullYear()}-${day.date.getMonth()}-${day.date.getDate()}`}
                  tabIndex={isSameDay(day.date, focusedDate) ? 0 : -1}
                  disabled={day.isDisabled}
                  onClick={() => handleDayClick(day)}
                  aria-selected={day.isSelected || day.isInRange || undefined}
                  aria-current={day.isToday ? "date" : undefined}
                  className={cn(
                    "relative flex h-9 w-full items-center justify-center rounded-lg text-sm font-medium transition-colors",
                    "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40",
                    !day.isCurrentMonth &&
                      !day.isSelected &&
                      "text-slate-300 dark:text-slate-600",
                    day.isCurrentMonth &&
                      !day.isSelected &&
                      !day.isInRange &&
                      !day.isDisabled &&
                      "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-[#1f2937]",
                    day.isToday &&
                      !day.isSelected &&
                      "font-bold text-primary",
                    day.isSelected &&
                      "bg-primary text-white hover:bg-primary/90",
                    day.isInRange &&
                      !day.isSelected &&
                      "bg-primary/10 dark:bg-primary/20",
                    day.isDisabled &&
                      "cursor-not-allowed text-slate-300 opacity-50 dark:text-slate-600",
                  )}
                >
                  {day.dayOfMonth}
                  {day.isToday && !day.isSelected && (
                    <span className="absolute bottom-1 left-1/2 h-0.5 w-1 -translate-x-1/2 rounded-full bg-primary" />
                  )}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    );
  },
);
