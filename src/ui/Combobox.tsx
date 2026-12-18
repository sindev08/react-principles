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
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "@/shared/utils/cn";
import { BottomSheet } from "./BottomSheet";

// ─── Types ────────────────────────────────────────────────────────────────────

export type ComboboxSize = "sm" | "md" | "lg";

export interface ComboboxOption {
  label: string;
  value: string;
  description?: string;
  icon?: ReactNode;
  badge?: ReactNode;
  disabled?: boolean;
}

export interface ComboboxProps {
  options: ComboboxOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  emptyText?: string;
  label?: string;
  description?: string;
  error?: string;
  size?: ComboboxSize;
  disabled?: boolean;
  clearable?: boolean;
  allowCreate?: boolean;
  onCreateOption?: (inputValue: string) => void;
  createLabel?: (inputValue: string) => string;
  leadingIcon?: ReactNode;
  bottomSheet?: boolean;
  mobileTitle?: string;
  name?: string;
  id?: string;
  className?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean | "true" | "false";
}

// ─── Constants ────────────────────────────────────────────────────────────────

const SIZE_CLASSES: Record<
  ComboboxSize,
  {
    input: string;
    label: string;
    icon: string;
    option: string;
    withLeadingIcon: string;
  }
> = {
  sm: {
    input: "h-8 pl-3 text-xs",
    label: "text-xs",
    icon: "h-3.5 w-3.5",
    option: "px-2.5 py-1.5 text-xs",
    withLeadingIcon: "pl-8",
  },
  md: {
    input: "h-10 pl-3.5 text-sm",
    label: "text-sm",
    icon: "h-4 w-4",
    option: "px-3 py-2 text-sm",
    withLeadingIcon: "pl-9",
  },
  lg: {
    input: "h-12 pl-4 text-base",
    label: "text-sm",
    icon: "h-4.5 w-4.5",
    option: "px-3.5 py-2.5 text-base",
    withLeadingIcon: "pl-10",
  },
};

function defaultCreateLabel(inputValue: string): string {
  return `Create "${inputValue}"`;
}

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

function renderBadge(badge: ReactNode): ReactNode {
  if (badge === undefined || badge === null) return null;
  if (typeof badge === "string" || typeof badge === "number") {
    return (
      <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary dark:bg-primary/20">
        {badge}
      </span>
    );
  }
  return <span className="shrink-0">{badge}</span>;
}

// ─── Component ────────────────────────────────────────────────────────────────

export const Combobox = forwardRef<HTMLInputElement, ComboboxProps>(
  function ComboboxRoot(
    {
      options,
      value,
      defaultValue,
      onValueChange,
      placeholder = "Search...",
      emptyText = "No results",
      label,
      description,
      error,
      size = "md",
      disabled = false,
      clearable = true,
      allowCreate = false,
      onCreateOption,
      createLabel = defaultCreateLabel,
      leadingIcon,
      bottomSheet = true,
      mobileTitle,
      name,
      id,
      className,
      "aria-label": ariaLabel,
      "aria-describedby": ariaDescribedBy,
      "aria-invalid": ariaInvalid,
    },
    ref,
  ) {
    const isDesktop = useIsDesktop();
    const useMobileSheet = !isDesktop && bottomSheet;

    const generatedId = useId();
    const listboxId = useId();
    const inputId = id ?? generatedId;

    const isControlled = value !== undefined;
    const [internalValue, setInternalValue] = useState(defaultValue ?? "");
    const selectedValue = isControlled ? value : internalValue;

    const selectedOption = useMemo(
      () => options.find((option) => option.value === selectedValue),
      [options, selectedValue],
    );

    const committedDisplay = useMemo(
      () =>
        selectedValue
          ? (selectedOption?.label ?? selectedValue)
          : "",
      [selectedOption, selectedValue],
    );

    const [query, setQuery] = useState(committedDisplay);
    const [open, setOpen] = useState(false);
    const [highlightedIndex, setHighlightedIndex] = useState(0);

    const containerRef = useRef<HTMLDivElement>(null);
    const listboxRef = useRef<HTMLDivElement>(null);

    const trimmedQuery = query.trim();

    const filtered = useMemo(() => {
      const q = trimmedQuery.toLowerCase();
      if (!q) return options;
      return options.filter(
        (option) =>
          option.label.toLowerCase().includes(q) ||
          option.description?.toLowerCase().includes(q),
      );
    }, [options, trimmedQuery]);

    const hasExactMatch = useMemo(() => {
      if (!trimmedQuery) return false;
      const lower = trimmedQuery.toLowerCase();
      return options.some(
        (opt) =>
          opt.label.toLowerCase() === lower ||
          opt.value.toLowerCase() === lower,
      );
    }, [options, trimmedQuery]);

    const showCreateOption = Boolean(
      allowCreate && trimmedQuery.length > 0 && !hasExactMatch,
    );
    const createOptionIndex = showCreateOption ? filtered.length : -1;
    const totalCount = filtered.length + (showCreateOption ? 1 : 0);

    const isIndexSelectable = useCallback(
      (idx: number) => {
        if (idx < 0 || idx >= totalCount) return false;
        if (showCreateOption && idx === createOptionIndex) return true;
        return !filtered[idx]?.disabled;
      },
      [totalCount, showCreateOption, createOptionIndex, filtered],
    );

    const findFirstSelectableIndex = useCallback(() => {
      for (let i = 0; i < totalCount; i++) {
        if (isIndexSelectable(i)) return i;
      }
      return -1;
    }, [totalCount, isIndexSelectable]);

    const findNextSelectableIndex = useCallback(
      (current: number, direction: 1 | -1) => {
        if (totalCount === 0) return -1;
        for (let step = 1; step <= totalCount; step++) {
          const candidate = current + direction * step;
          if (candidate < 0 || candidate >= totalCount) break;
          if (isIndexSelectable(candidate)) return candidate;
        }
        return isIndexSelectable(current) ? current : findFirstSelectableIndex();
      },
      [totalCount, isIndexSelectable, findFirstSelectableIndex],
    );

    // Sync input display with selected value whenever dropdown closes or value changes while closed
    useEffect(() => {
      if (!open) {
        setQuery(committedDisplay);
      }
    }, [committedDisplay, open]);

    // Close on click outside (desktop / inline mode)
    useEffect(() => {
      if (!open || useMobileSheet) return;
      const onPointerDown = (event: MouseEvent) => {
        if (!containerRef.current?.contains(event.target as Node)) {
          setOpen(false);
        }
      };
      window.addEventListener("mousedown", onPointerDown);
      return () => window.removeEventListener("mousedown", onPointerDown);
    }, [open, useMobileSheet]);

    // Scroll highlighted option into view
    useEffect(() => {
      if (!open || highlightedIndex < 0) return;
      const el = listboxRef.current?.querySelector<HTMLElement>(
        `[data-combobox-index="${highlightedIndex}"]`,
      );
      el?.scrollIntoView?.({ block: "nearest" });
    }, [open, highlightedIndex]);

    const selectValue = useCallback(
      (nextValue: string, explicitLabel?: string) => {
        if (!isControlled) setInternalValue(nextValue);
        onValueChange?.(nextValue);
        const matched = options.find((option) => option.value === nextValue);
        setQuery(
          explicitLabel ??
            matched?.label ??
            (nextValue ? nextValue : ""),
        );
        setOpen(false);
      },
      [isControlled, onValueChange, options],
    );

    const handleCreate = useCallback(() => {
      if (!trimmedQuery) return;
      onCreateOption?.(trimmedQuery);
      selectValue(trimmedQuery, trimmedQuery);
    }, [trimmedQuery, onCreateOption, selectValue]);

    const handleClear = useCallback(() => {
      if (!isControlled) setInternalValue("");
      onValueChange?.("");
      setQuery("");
      setOpen(false);
    }, [isControlled, onValueChange]);

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
      if (disabled) return;

      if (!open && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
        event.preventDefault();
        setOpen(true);
        const firstIdx = findFirstSelectableIndex();
        setHighlightedIndex(firstIdx >= 0 ? firstIdx : 0);
        return;
      }

      if (event.key === "ArrowDown") {
        event.preventDefault();
        setHighlightedIndex((prev) => findNextSelectableIndex(prev, 1));
        return;
      }

      if (event.key === "ArrowUp") {
        event.preventDefault();
        setHighlightedIndex((prev) => findNextSelectableIndex(prev, -1));
        return;
      }

      if (event.key === "Home" && open) {
        event.preventDefault();
        setHighlightedIndex(findFirstSelectableIndex());
        return;
      }

      if (event.key === "End" && open) {
        event.preventDefault();
        for (let i = totalCount - 1; i >= 0; i--) {
          if (isIndexSelectable(i)) {
            setHighlightedIndex(i);
            break;
          }
        }
        return;
      }

      if (event.key === "Enter" && open) {
        event.preventDefault();
        if (showCreateOption && highlightedIndex === createOptionIndex) {
          handleCreate();
          return;
        }
        const option = filtered[highlightedIndex];
        if (option && !option.disabled) {
          selectValue(option.value, option.label);
        }
        return;
      }

      if (event.key === "Escape") {
        setOpen(false);
        setQuery(committedDisplay);
      }
    };

    const s = SIZE_CLASSES[size];
    const showClear = Boolean(clearable && selectedValue && !disabled);
    const activeOptionId =
      open && highlightedIndex >= 0 && highlightedIndex < totalCount
        ? `${listboxId}-option-${highlightedIndex}`
        : undefined;

    const optionsListContent = (
      <>
        {filtered.length === 0 && !showCreateOption && (
          <p className="px-3 py-2 text-xs text-slate-500 dark:text-slate-400">
            {emptyText}
          </p>
        )}

        {filtered.map((option, index) => {
          const isSelected = selectedValue === option.value;
          const isHighlighted = index === highlightedIndex;

          return (
            <button
              key={option.value}
              id={`${listboxId}-option-${index}`}
              data-combobox-index={index}
              type="button"
              role="option"
              aria-selected={isSelected}
              disabled={option.disabled}
              onMouseDown={(event) => event.preventDefault()}
              onMouseEnter={() => {
                if (!option.disabled) setHighlightedIndex(index);
              }}
              onClick={() => {
                if (!option.disabled) {
                  selectValue(option.value, option.label);
                }
              }}
              className={cn(
                "flex w-full items-start justify-between gap-2 rounded-lg text-left transition-colors",
                s.option,
                isHighlighted && !option.disabled && "bg-primary/10 dark:bg-primary/20",
                !isHighlighted && "hover:bg-slate-50 dark:hover:bg-[#0d1117]",
                option.disabled && "cursor-not-allowed opacity-50",
              )}
            >
              <span className="flex min-w-0 flex-1 items-start gap-2">
                {option.icon && (
                  <span
                    className={cn(
                      "mt-0.5 flex shrink-0 items-center",
                      s.icon,
                      isSelected ? "text-primary" : "text-slate-400 dark:text-slate-500",
                    )}
                  >
                    {option.icon}
                  </span>
                )}

                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span
                      className={cn(
                        "truncate text-slate-900 dark:text-white",
                        isSelected && "font-medium text-primary dark:text-primary",
                      )}
                    >
                      {option.label}
                    </span>
                    {option.badge !== undefined && renderBadge(option.badge)}
                  </span>
                  {option.description && (
                    <span className="mt-0.5 block truncate text-xs text-slate-500 dark:text-slate-400">
                      {option.description}
                    </span>
                  )}
                </span>
              </span>

              <svg
                className={cn(
                  "mt-0.5 shrink-0",
                  s.icon,
                  isSelected ? "text-primary" : "text-transparent",
                )}
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M3.5 8.5L6.5 11.5L12.5 4.5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          );
        })}

        {showCreateOption && (
          <button
            id={`${listboxId}-option-${createOptionIndex}`}
            data-combobox-index={createOptionIndex}
            type="button"
            role="option"
            aria-selected={false}
            onMouseDown={(event) => event.preventDefault()}
            onMouseEnter={() => setHighlightedIndex(createOptionIndex)}
            onClick={handleCreate}
            className={cn(
              "mt-0.5 flex w-full items-center gap-2 rounded-lg text-left font-medium text-primary transition-colors",
              s.option,
              highlightedIndex === createOptionIndex
                ? "bg-primary/15 dark:bg-primary/25"
                : "bg-primary/5 hover:bg-primary/10 dark:bg-primary/10 dark:hover:bg-primary/20",
            )}
          >
            <svg
              className={cn("shrink-0", s.icon)}
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M8 3.5V12.5M3.5 8H12.5"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            </svg>
            <span className="truncate">{createLabel(trimmedQuery)}</span>
          </button>
        )}
      </>
    );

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

        <div ref={containerRef} className="relative">
          {leadingIcon && (
            <span
              className={cn(
                "pointer-events-none absolute left-3 top-1/2 flex -translate-y-1/2 items-center text-slate-400",
                s.icon,
                disabled && "opacity-50",
              )}
            >
              {leadingIcon}
            </span>
          )}

          {useMobileSheet ? (
            <>
              <button
                id={inputId}
                type="button"
                disabled={disabled}
                aria-expanded={open}
                aria-haspopup="dialog"
                aria-controls={open ? listboxId : undefined}
                aria-label={ariaLabel}
                aria-describedby={ariaDescribedBy}
                onClick={() => {
                  if (disabled) return;
                  setQuery("");
                  setHighlightedIndex(0);
                  setOpen(true);
                }}
                className={cn(
                  "flex w-full items-center rounded-lg border border-slate-200 bg-white text-left outline-hidden transition-all",
                  "hover:border-slate-300 focus:border-primary focus:ring-2 focus:ring-primary/20",
                  "dark:border-[#1f2937] dark:bg-[#0d1117] dark:hover:border-slate-600",
                  s.input,
                  leadingIcon && s.withLeadingIcon,
                  showClear ? "pr-16" : "pr-10",
                  committedDisplay
                    ? "text-slate-900 dark:text-white"
                    : "text-slate-400 dark:text-slate-500",
                  error &&
                    "border-red-400 focus:border-red-400 focus:ring-red-400/20 dark:border-red-500 dark:focus:border-red-500",
                  disabled && "cursor-not-allowed opacity-50",
                )}
              >
                <span className="truncate">{committedDisplay || placeholder}</span>
              </button>

              <input
                ref={ref}
                type="hidden"
                name={name}
                value={selectedValue}
                disabled={disabled}
                aria-invalid={Boolean(error) || ariaInvalid}
              />
            </>
          ) : (
            <input
              ref={ref}
              id={inputId}
              role="combobox"
              disabled={disabled}
              aria-expanded={open}
              aria-controls={listboxId}
              aria-activedescendant={activeOptionId}
              aria-autocomplete="list"
              aria-label={ariaLabel}
              aria-describedby={ariaDescribedBy}
              aria-invalid={Boolean(error) || ariaInvalid}
              autoComplete="off"
              value={query}
              placeholder={placeholder}
              onChange={(event) => {
                const nextQuery = event.target.value;
                setQuery(nextQuery);
                setOpen(true);
                setHighlightedIndex(0);
              }}
              onFocus={() => {
                if (!disabled) setOpen(true);
              }}
              onKeyDown={handleKeyDown}
              className={cn(
                "w-full rounded-lg border border-slate-200 bg-white text-slate-900 outline-hidden transition-all",
                "placeholder:text-slate-400 hover:border-slate-300 focus:border-primary focus:ring-2 focus:ring-primary/20",
                "dark:border-[#1f2937] dark:bg-[#0d1117] dark:text-white dark:placeholder:text-slate-500 dark:hover:border-slate-600",
                s.input,
                leadingIcon && s.withLeadingIcon,
                showClear ? "pr-16" : "pr-10",
                error &&
                  "border-red-400 focus:border-red-400 focus:ring-red-400/20 dark:border-red-500 dark:focus:border-red-500",
                disabled && "cursor-not-allowed opacity-50",
              )}
            />
          )}

          {showClear && (
            <button
              type="button"
              aria-label="Clear selection"
              onMouseDown={(event) => event.preventDefault()}
              onClick={handleClear}
              className={cn(
                "absolute right-8 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 transition-colors",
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

          <span
            className={cn(
              "pointer-events-none absolute right-3 top-1/2 flex -translate-y-1/2 items-center text-slate-400 transition-transform duration-200",
              open && "rotate-180 text-primary",
              disabled && "opacity-50",
            )}
            aria-hidden="true"
          >
            <svg className={s.icon} viewBox="0 0 16 16" fill="none">
              <path
                d="M4 6L8 10L12 6"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>

          {!useMobileSheet && name && (
            <input
              type="hidden"
              name={name}
              value={selectedValue}
              disabled={disabled}
            />
          )}

          {!useMobileSheet && open && !disabled && (
            <div
              ref={listboxRef}
              id={listboxId}
              role="listbox"
              className="absolute z-40 mt-2 max-h-64 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg dark:border-[#1f2937] dark:bg-[#161b22]"
            >
              {optionsListContent}
            </div>
          )}

          {useMobileSheet && (
            <BottomSheet
              open={open}
              onOpenChange={(next) => {
                setOpen(next);
                if (!next) setQuery(committedDisplay);
              }}
              title={mobileTitle ?? label ?? placeholder}
              desktopCentered={false}
              size="lg"
            >
              <div className="space-y-3">
                <div className="relative">
                  <input
                    type="text"
                    role="combobox"
                    aria-expanded={open}
                    aria-controls={listboxId}
                    aria-activedescendant={activeOptionId}
                    aria-autocomplete="list"
                    aria-label={ariaLabel ?? label ?? placeholder}
                    autoComplete="off"
                    value={query}
                    placeholder={placeholder}
                    onChange={(event) => {
                      setQuery(event.target.value);
                      setHighlightedIndex(0);
                    }}
                    onKeyDown={handleKeyDown}
                    className={cn(
                      "h-10 w-full rounded-lg border border-slate-200 bg-white px-3.5 pr-9 text-sm text-slate-900 outline-hidden transition-all",
                      "placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/20",
                      "dark:border-[#1f2937] dark:bg-[#0d1117] dark:text-white dark:placeholder:text-slate-500",
                    )}
                  />
                  {query && (
                    <button
                      type="button"
                      aria-label="Clear search"
                      onClick={() => {
                        setQuery("");
                        setHighlightedIndex(0);
                      }}
                      className="absolute right-2 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-[#1f2937] dark:hover:text-slate-200"
                    >
                      <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <path d="M12 4L4 12M4 4l8 8" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
                      </svg>
                    </button>
                  )}
                </div>

                <div
                  ref={listboxRef}
                  id={listboxId}
                  role="listbox"
                  className="max-h-[50dvh] space-y-0.5 overflow-y-auto"
                >
                  {optionsListContent}
                </div>
              </div>
            </BottomSheet>
          )}
        </div>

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
