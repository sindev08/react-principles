"use client";

import {
  Children,
  forwardRef,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "@/shared/utils/cn";
import { AdaptivePopover } from "./AdaptivePopover";

// ─── Types ────────────────────────────────────────────────────────────────────

export type SelectSize = "sm" | "md" | "lg";
export type SelectVariant = "default" | "pill" | "ghost";

export interface SelectOption {
  label: string;
  value: string;
  description?: string;
  icon?: ReactNode;
  badge?: ReactNode;
  disabled?: boolean;
}

export interface SelectChangeEvent {
  target: { value: string; name?: string };
  currentTarget: { value: string; name?: string };
}

export interface SelectProps
  extends Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    "value" | "defaultValue" | "onChange" | "size"
  > {
  label?: string;
  description?: string;
  error?: string;
  size?: SelectSize;
  variant?: SelectVariant;
  options?: SelectOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  onChange?: (event: SelectChangeEvent) => void;
  placeholder?: string;
  leadingIcon?: ReactNode;
  bottomSheet?: boolean;
  mobileTitle?: string;
  required?: boolean;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const SIZE_CLASSES: Record<
  SelectSize,
  { trigger: string; label: string; icon: string; option: string }
> = {
  sm: {
    trigger: "h-8 px-3 text-xs",
    label: "text-xs",
    icon: "h-3.5 w-3.5",
    option: "px-2.5 py-1.5 text-xs",
  },
  md: {
    trigger: "h-10 px-3.5 text-sm",
    label: "text-sm",
    icon: "h-4 w-4",
    option: "px-3 py-2 text-sm",
  },
  lg: {
    trigger: "h-12 px-4 text-base",
    label: "text-sm",
    icon: "h-4.5 w-4.5",
    option: "px-3.5 py-2.5 text-base",
  },
};

const VARIANT_CLASSES: Record<SelectVariant, string> = {
  default:
    "rounded-lg border border-slate-200 bg-white text-slate-900 hover:border-slate-300 " +
    "focus:border-primary focus:ring-2 focus:ring-primary/20 " +
    "dark:border-[#1f2937] dark:bg-[#0d1117] dark:text-white dark:hover:border-slate-600",
  pill:
    "rounded-full border border-slate-200 bg-white text-slate-900 hover:border-slate-300 " +
    "focus:border-primary focus:ring-2 focus:ring-primary/20 " +
    "dark:border-[#1f2937] dark:bg-[#0d1117] dark:text-white dark:hover:border-slate-600",
  ghost:
    "rounded-lg border border-transparent bg-transparent text-slate-900 hover:bg-slate-100 " +
    "focus:border-primary focus:ring-2 focus:ring-primary/20 " +
    "dark:text-white dark:hover:bg-[#161b22]",
};

const ERROR_CLASSES =
  "border-red-400 focus:border-red-400 focus:ring-red-400/20 dark:border-red-500 dark:focus:border-red-500";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function extractOptionsFromChildren(children: ReactNode): SelectOption[] {
  const parsed: SelectOption[] = [];
  for (const node of Children.toArray(children)) {
    if (!isValidElement(node)) continue;
    if (node.type === "option") {
      const props = node.props as {
        value?: string | number;
        disabled?: boolean;
        children?: ReactNode;
      };
      const textLabel =
        typeof props.children === "string" || typeof props.children === "number"
          ? String(props.children)
          : String(props.value ?? "");
      const val = props.value !== undefined ? String(props.value) : textLabel;
      parsed.push({
        label: textLabel,
        value: val,
        disabled: props.disabled,
      });
    }
  }
  return parsed;
}

function findFirstEnabledIndex(opts: SelectOption[]): number {
  return opts.findIndex((o) => !o.disabled);
}

function findLastEnabledIndex(opts: SelectOption[]): number {
  for (let i = opts.length - 1; i >= 0; i--) {
    if (!opts[i]?.disabled) return i;
  }
  return -1;
}

function findNextEnabledIndex(
  opts: SelectOption[],
  current: number,
  direction: 1 | -1,
): number {
  const len = opts.length;
  if (len === 0) return -1;

  for (let step = 1; step <= len; step++) {
    const idx = (((current + direction * step) % len) + len) % len;
    if (!opts[idx]?.disabled) return idx;
  }
  return -1;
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

export const Select = forwardRef<HTMLInputElement, SelectProps>(
  function SelectRoot(
    {
      label,
      description,
      error,
      size = "md",
      variant = "default",
      options,
      value,
      defaultValue,
      onValueChange,
      onChange,
      placeholder,
      leadingIcon,
      bottomSheet = true,
      mobileTitle,
      disabled,
      required,
      name,
      className,
      id,
      children,
      onKeyDown,
      ...rest
    },
    ref,
  ) {
    const [open, setOpen] = useState(false);
    const [internalValue, setInternalValue] = useState<string>(
      defaultValue ?? "",
    );
    const [activeIndex, setActiveIndex] = useState<number>(-1);

    const triggerRef = useRef<HTMLButtonElement>(null);
    const listboxRef = useRef<HTMLDivElement>(null);
    const listboxId = useId();

    const resolvedOptions = useMemo<SelectOption[]>(
      () => options ?? extractOptionsFromChildren(children),
      [options, children],
    );

    const isControlled = value !== undefined;
    const selectedValue = isControlled ? value : internalValue;

    const selectedIndex = useMemo(
      () => resolvedOptions.findIndex((opt) => opt.value === selectedValue),
      [resolvedOptions, selectedValue],
    );
    const selectedOption =
      selectedIndex >= 0 ? resolvedOptions[selectedIndex] : undefined;

    const selectId =
      id ?? (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);
    const sizeTokens = SIZE_CLASSES[size];

    // Keep activeIndex synced when opening
    useEffect(() => {
      if (!open) return;
      if (selectedIndex >= 0 && !resolvedOptions[selectedIndex]?.disabled) {
        setActiveIndex(selectedIndex);
      } else {
        setActiveIndex(findFirstEnabledIndex(resolvedOptions));
      }
    }, [open, selectedIndex, resolvedOptions]);

    // Scroll active option into view during keyboard navigation
    useEffect(() => {
      if (!open || activeIndex < 0) return;
      const optEl = listboxRef.current?.querySelector<HTMLElement>(
        `[data-select-index="${activeIndex}"]`,
      );
      optEl?.scrollIntoView?.({ block: "nearest" });
    }, [open, activeIndex]);

    const handleSelectOption = useCallback(
      (option: SelectOption) => {
        if (option.disabled) return;
        if (!isControlled) {
          setInternalValue(option.value);
        }
        onValueChange?.(option.value);
        onChange?.({
          target: { value: option.value, name },
          currentTarget: { value: option.value, name },
        });
        setOpen(false);
        triggerRef.current?.focus();
      },
      [isControlled, onValueChange, onChange, name],
    );

    const handleNavigationKey = useCallback(
      (event: KeyboardEvent<HTMLElement>) => {
        if (disabled) return;

        if (!open) {
          if (
            event.key === "ArrowDown" ||
            event.key === "Enter" ||
            event.key === " "
          ) {
            event.preventDefault();
            setOpen(true);
            const initial =
              selectedIndex >= 0 && !resolvedOptions[selectedIndex]?.disabled
                ? selectedIndex
                : findFirstEnabledIndex(resolvedOptions);
            setActiveIndex(initial);
          } else if (event.key === "ArrowUp") {
            event.preventDefault();
            setOpen(true);
            const initial =
              selectedIndex >= 0 && !resolvedOptions[selectedIndex]?.disabled
                ? selectedIndex
                : findLastEnabledIndex(resolvedOptions);
            setActiveIndex(initial);
          }
          return;
        }

        switch (event.key) {
          case "ArrowDown": {
            event.preventDefault();
            setActiveIndex((prev) =>
              findNextEnabledIndex(
                resolvedOptions,
                prev < 0 ? -1 : prev,
                1,
              ),
            );
            break;
          }
          case "ArrowUp": {
            event.preventDefault();
            setActiveIndex((prev) =>
              findNextEnabledIndex(
                resolvedOptions,
                prev < 0 ? resolvedOptions.length : prev,
                -1,
              ),
            );
            break;
          }
          case "Home": {
            event.preventDefault();
            setActiveIndex(findFirstEnabledIndex(resolvedOptions));
            break;
          }
          case "End": {
            event.preventDefault();
            setActiveIndex(findLastEnabledIndex(resolvedOptions));
            break;
          }
          case "Enter":
          case " ": {
            event.preventDefault();
            const opt =
              activeIndex >= 0 ? resolvedOptions[activeIndex] : undefined;
            if (opt && !opt.disabled) {
              handleSelectOption(opt);
            }
            break;
          }
          case "Escape": {
            event.preventDefault();
            event.stopPropagation();
            setOpen(false);
            triggerRef.current?.focus();
            break;
          }
          case "Tab": {
            setOpen(false);
            break;
          }
          default:
            break;
        }
      },
      [
        disabled,
        open,
        selectedIndex,
        resolvedOptions,
        activeIndex,
        handleSelectOption,
      ],
    );

    const displayPlaceholder = placeholder ?? "Select an option";

    return (
      <div className={cn("flex flex-col gap-1.5", className)}>
        {label && (
          <label
            htmlFor={selectId}
            className={cn(
              "font-medium text-slate-700 dark:text-slate-300",
              sizeTokens.label,
              disabled && "opacity-50",
            )}
          >
            {label}
          </label>
        )}

        <div className="relative">
          <button
            {...rest}
            ref={triggerRef}
            id={selectId}
            type="button"
            role="combobox"
            disabled={disabled}
            aria-expanded={open}
            aria-haspopup="listbox"
            aria-controls={open ? listboxId : undefined}
            aria-activedescendant={
              open && activeIndex >= 0
                ? `${listboxId}-option-${activeIndex}`
                : undefined
            }
            aria-invalid={Boolean(error) || rest["aria-invalid"]}
            onClick={(event) => {
              rest.onClick?.(event);
              if (!disabled) {
                setOpen((prev) => !prev);
              }
            }}
            onKeyDown={(event) => {
              onKeyDown?.(event);
              if (!event.defaultPrevented) {
                handleNavigationKey(event);
              }
            }}
            className={cn(
              "flex w-full items-center justify-between gap-2 text-left outline-hidden transition-all",
              VARIANT_CLASSES[variant],
              sizeTokens.trigger,
              open &&
                !error &&
                "border-primary ring-2 ring-primary/20 dark:border-primary",
              error && ERROR_CLASSES,
              disabled && "cursor-not-allowed opacity-50",
            )}
          >
            <span className="flex min-w-0 flex-1 items-center gap-2">
              {leadingIcon && (
                <span
                  className={cn(
                    "flex shrink-0 items-center text-slate-400",
                    sizeTokens.icon,
                  )}
                >
                  {leadingIcon}
                </span>
              )}

              {selectedOption?.icon && (
                <span
                  className={cn(
                    "flex shrink-0 items-center text-primary",
                    sizeTokens.icon,
                  )}
                >
                  {selectedOption.icon}
                </span>
              )}

              <span
                className={cn(
                  "truncate",
                  !selectedOption && "text-slate-400 dark:text-slate-500",
                )}
              >
                {selectedOption ? selectedOption.label : displayPlaceholder}
              </span>

              {selectedOption?.badge !== undefined &&
                renderBadge(selectedOption.badge)}
            </span>

            <svg
              className={cn(
                "shrink-0 text-slate-400 transition-transform duration-200",
                sizeTokens.icon,
                open && "rotate-180 text-primary",
              )}
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M4 6L8 10L12 6"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          {/* Hidden input for form submission + ref forwarding */}
          <input
            ref={ref}
            type="hidden"
            name={name}
            value={selectedValue}
            disabled={disabled}
            required={required}
          />
        </div>

        <AdaptivePopover
          triggerRef={triggerRef}
          open={open}
          onOpenChange={setOpen}
          matchTriggerWidth
          bottomSheet={bottomSheet}
          mobileTitle={mobileTitle ?? label ?? displayPlaceholder}
          className="p-1.5"
        >
          <div
            ref={listboxRef}
            id={listboxId}
            role="listbox"
            aria-label={label ?? displayPlaceholder}
            tabIndex={-1}
            onKeyDown={handleNavigationKey}
            className="max-h-64 overflow-y-auto outline-hidden"
          >
            {resolvedOptions.length === 0 ? (
              <div className="px-3 py-4 text-center text-xs text-slate-400 dark:text-slate-500">
                No options available
              </div>
            ) : (
              resolvedOptions.map((option, idx) => {
                const isSelected = option.value === selectedValue;
                const isActive = idx === activeIndex;

                return (
                  <button
                    key={option.value}
                    id={`${listboxId}-option-${idx}`}
                    data-select-index={idx}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    disabled={option.disabled}
                    onMouseEnter={() => {
                      if (!option.disabled) setActiveIndex(idx);
                    }}
                    onClick={() => handleSelectOption(option)}
                    className={cn(
                      "flex w-full items-center justify-between gap-2 rounded-lg text-left transition-colors",
                      sizeTokens.option,
                      "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40",
                      isSelected
                        ? "bg-primary/10 font-medium text-primary dark:bg-primary/20"
                        : isActive && !option.disabled
                          ? "bg-slate-100 text-slate-900 dark:bg-[#1f2937] dark:text-white"
                          : "text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-[#1f2937]/70",
                      option.disabled &&
                        "cursor-not-allowed opacity-45 hover:bg-transparent dark:hover:bg-transparent",
                    )}
                  >
                    <span className="flex min-w-0 flex-1 items-start gap-2.5">
                      {option.icon && (
                        <span
                          className={cn(
                            "mt-0.5 flex shrink-0 items-center",
                            sizeTokens.icon,
                            isSelected
                              ? "text-primary"
                              : "text-slate-400 dark:text-slate-500",
                          )}
                        >
                          {option.icon}
                        </span>
                      )}

                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span className="truncate">{option.label}</span>
                          {option.badge !== undefined &&
                            renderBadge(option.badge)}
                        </span>
                        {option.description && (
                          <span className="mt-0.5 block truncate text-xs font-normal text-slate-500 dark:text-slate-400">
                            {option.description}
                          </span>
                        )}
                      </span>
                    </span>

                    {isSelected && (
                      <svg
                        className={cn("shrink-0 text-primary", sizeTokens.icon)}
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
                    )}
                  </button>
                );
              })
            )}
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
