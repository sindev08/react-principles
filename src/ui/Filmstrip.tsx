"use client";
/* eslint-disable @next/next/no-img-element */

import {
  useCallback,
  useRef,
  useState,
  type DragEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "@/shared/utils/cn";

// ─── Types ────────────────────────────────────────────────────────────────────

export type FilmstripAspectRatio = "16/9" | "9/16" | "1/1" | "4/5";
export type FilmstripSize = "sm" | "md" | "lg";
export type FilmstripOrientation = "horizontal" | "vertical";

export interface FilmstripItem {
  id: string;
  label?: string;
  thumbnail?: ReactNode | string;
  badge?: string;
  disabled?: boolean;
}

export interface FilmstripProps {
  items: FilmstripItem[];
  activeId?: string;
  defaultActiveId?: string;
  onSelect?: (id: string) => void;
  onReorder?: (fromIndex: number, toIndex: number) => void;
  onAdd?: () => void;
  onRemove?: (id: string) => void;
  aspectRatio?: FilmstripAspectRatio;
  size?: FilmstripSize;
  orientation?: FilmstripOrientation;
  className?: string;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const ASPECT_CLASSES: Record<FilmstripAspectRatio, string> = {
  "16/9": "aspect-video",
  "9/16": "aspect-[9/16]",
  "1/1": "aspect-square",
  "4/5": "aspect-[4/5]",
};

const HORIZONTAL_WIDTH_CLASSES: Record<FilmstripSize, string> = {
  sm: "w-24",
  md: "w-32",
  lg: "w-44",
};

const VERTICAL_WIDTH_CLASSES: Record<FilmstripSize, string> = {
  sm: "w-28",
  md: "w-36",
  lg: "w-48",
};

// ─── Component ────────────────────────────────────────────────────────────────

export function Filmstrip({
  items,
  activeId,
  defaultActiveId,
  onSelect,
  onReorder,
  onAdd,
  onRemove,
  aspectRatio = "16/9",
  size = "md",
  orientation = "horizontal",
  className,
}: FilmstripProps) {
  const isControlled = activeId !== undefined;
  const firstEnabledId = items.find((item) => !item.disabled)?.id;
  const [internalActiveId, setInternalActiveId] = useState<string | undefined>(
    defaultActiveId ?? firstEnabledId,
  );
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const currentActiveId = isControlled ? activeId : internalActiveId;
  const isHorizontal = orientation === "horizontal";
  const tileWidthClass = isHorizontal
    ? HORIZONTAL_WIDTH_CLASSES[size]
    : VERTICAL_WIDTH_CLASSES[size];

  const selectItem = useCallback(
    (item: FilmstripItem) => {
      if (item.disabled) return;
      if (!isControlled) {
        setInternalActiveId(item.id);
      }
      onSelect?.(item.id);
    },
    [isControlled, onSelect],
  );

  const moveSelection = useCallback(
    (currentIndex: number, direction: -1 | 1) => {
      if (items.length === 0) return;
      for (let step = 1; step <= items.length; step++) {
        const candidateIndex =
          (currentIndex + direction * step + items.length) % items.length;
        const candidate = items[candidateIndex];
        if (candidate && !candidate.disabled) {
          selectItem(candidate);
          itemRefs.current[candidateIndex]?.focus();
          return;
        }
      }
    },
    [items, selectItem],
  );

  const handleItemKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const prevKey = isHorizontal ? "ArrowLeft" : "ArrowUp";
    const nextKey = isHorizontal ? "ArrowRight" : "ArrowDown";

    if (event.key === nextKey) {
      event.preventDefault();
      moveSelection(index, 1);
    } else if (event.key === prevKey) {
      event.preventDefault();
      moveSelection(index, -1);
    } else if (event.key === "Home") {
      event.preventDefault();
      const first = items.findIndex((item) => !item.disabled);
      if (first >= 0 && items[first]) {
        selectItem(items[first]);
        itemRefs.current[first]?.focus();
      }
    } else if (event.key === "End") {
      event.preventDefault();
      for (let i = items.length - 1; i >= 0; i--) {
        const candidate = items[i];
        if (candidate && !candidate.disabled) {
          selectItem(candidate);
          itemRefs.current[i]?.focus();
          break;
        }
      }
    }
  };

  const handleDragStart = (event: DragEvent<HTMLDivElement>, index: number) => {
    if (!onReorder || items[index]?.disabled) return;
    setDragIndex(index);
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", String(index));
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>, index: number) => {
    if (!onReorder || dragIndex === null) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    if (dragOverIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>, targetIndex: number) => {
    if (!onReorder) return;
    event.preventDefault();
    const rawFrom = event.dataTransfer.getData("text/plain");
    const parsedFrom = rawFrom !== "" ? Number.parseInt(rawFrom, 10) : Number.NaN;
    const fromIndex = dragIndex ?? (Number.isFinite(parsedFrom) ? parsedFrom : null);

    if (fromIndex !== null && fromIndex !== targetIndex && !items[targetIndex]?.disabled) {
      onReorder(fromIndex, targetIndex);
    }
    setDragIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDragIndex(null);
    setDragOverIndex(null);
  };

  return (
    <div
      role="listbox"
      aria-label="Filmstrip items"
      aria-orientation={orientation}
      className={cn(
        "flex gap-3 rounded-xl border border-slate-200 bg-slate-50/75 p-3 dark:border-[#1f2937] dark:bg-[#0d1117]",
        isHorizontal
          ? "w-full flex-row items-stretch overflow-x-auto"
          : "max-h-[480px] w-fit flex-col overflow-y-auto",
        className,
      )}
    >
      {items.map((item, index) => {
        const isActive = item.id === currentActiveId;
        const isDragging = dragIndex === index;
        const isDropTarget = dragOverIndex === index && dragIndex !== index;
        const canDrag = Boolean(onReorder) && !item.disabled;

        return (
          <div
            key={item.id}
            draggable={canDrag}
            onDragStart={(event) => handleDragStart(event, index)}
            onDragOver={(event) => handleDragOver(event, index)}
            onDrop={(event) => handleDrop(event, index)}
            onDragEnd={handleDragEnd}
            className={cn(
              "group relative shrink-0 rounded-xl transition-all",
              tileWidthClass,
              isDragging && "opacity-50",
              isDropTarget && "ring-2 ring-primary/60 ring-offset-2 dark:ring-offset-[#0d1117]",
            )}
          >
            <button
              ref={(el) => {
                itemRefs.current[index] = el;
              }}
              type="button"
              role="option"
              aria-selected={isActive}
              disabled={item.disabled}
              onClick={() => selectItem(item)}
              onKeyDown={(event) => handleItemKeyDown(event, index)}
              className={cn(
                "flex w-full flex-col overflow-hidden rounded-xl border text-left transition-all",
                "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/50",
                "disabled:cursor-not-allowed disabled:opacity-45",
                isActive
                  ? "border-primary bg-white ring-2 ring-primary shadow-sm dark:bg-[#161b22]"
                  : "border-slate-200 bg-white hover:border-slate-300 dark:border-[#1f2937] dark:bg-[#161b22] dark:hover:border-slate-600",
                canDrag && "cursor-grab active:cursor-grabbing",
              )}
            >
              {/* Thumbnail Frame */}
              <div
                className={cn(
                  "relative w-full overflow-hidden bg-slate-100 dark:bg-[#0d1117]",
                  ASPECT_CLASSES[aspectRatio],
                )}
              >
                {typeof item.thumbnail === "string" ? (
                  <img
                    src={item.thumbnail}
                    alt={item.label ?? `Frame ${index + 1}`}
                    draggable={false}
                    className="h-full w-full object-cover"
                  />
                ) : item.thumbnail !== undefined ? (
                  <div className="flex h-full w-full items-center justify-center">
                    {item.thumbnail}
                  </div>
                ) : (
                  <div className="flex h-full w-full items-center justify-center font-mono text-xs font-semibold text-slate-400 dark:text-slate-500">
                    #{index + 1}
                  </div>
                )}

                {item.badge && (
                  <span className="absolute left-1.5 top-1.5 rounded-md border border-slate-200/80 bg-white/90 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-700 shadow-xs backdrop-blur-xs dark:border-[#1f2937] dark:bg-[#161b22]/90 dark:text-slate-200">
                    {item.badge}
                  </span>
                )}
              </div>

              {/* Footer Label */}
              <div className="flex items-center justify-between gap-1.5 px-2 py-1.5">
                <span className="truncate text-xs font-medium text-slate-800 dark:text-slate-200">
                  {item.label ?? `Frame ${index + 1}`}
                </span>
                <span className="shrink-0 font-mono text-[10px] text-slate-400 dark:text-slate-500">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>
            </button>

            {/* Optional Remove Button (Sibling to avoid nested interactive button) */}
            {onRemove && !item.disabled && (
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  onRemove(item.id);
                }}
                aria-label={`Remove ${item.label ?? item.id}`}
                className={cn(
                  "absolute right-1.5 top-1.5 z-10 inline-flex h-5 w-5 items-center justify-center rounded-full",
                  "border border-slate-200 bg-white/90 text-slate-500 opacity-0 shadow-xs transition-opacity",
                  "hover:border-red-300 hover:bg-red-50 hover:text-red-600",
                  "group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/50",
                  "dark:border-[#1f2937] dark:bg-[#161b22]/90 dark:text-slate-400 dark:hover:border-red-500/40 dark:hover:bg-red-950/60 dark:hover:text-red-400",
                )}
              >
                <svg className="h-3 w-3" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                  <path
                    d="M9 3 3 9M3 3l6 6"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            )}
          </div>
        );
      })}

      {/* Optional Add Tile */}
      {onAdd && (
        <button
          type="button"
          onClick={onAdd}
          aria-label="Add item"
          className={cn(
            "flex shrink-0 flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-white/70 p-3 text-slate-500 transition-colors",
            "hover:border-primary hover:bg-primary/5 hover:text-primary",
            "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/50",
            "dark:border-[#1f2937] dark:bg-[#161b22]/60 dark:text-slate-400 dark:hover:border-primary dark:hover:text-primary",
            tileWidthClass,
            ASPECT_CLASSES[aspectRatio],
          )}
        >
          <svg className="h-5 w-5" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path
              d="M10 4v12M4 10h12"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
          </svg>
          <span className="text-xs font-medium">Add</span>
        </button>
      )}
    </div>
  );
}
