"use client";
/* eslint-disable @next/next/no-img-element */

import {
  useCallback,
  useMemo,
  useState,
  type DragEvent,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { cn } from "@/shared/utils/cn";

// ─── Types ────────────────────────────────────────────────────────────────────

export type KanbanPriority = "low" | "medium" | "high" | "urgent";
export type KanbanSize = "sm" | "md" | "lg";
export type KanbanColumnColor =
  | "slate"
  | "primary"
  | "emerald"
  | "amber"
  | "violet"
  | "rose"
  | "sky";

export interface KanbanAssignee {
  name: string;
  avatar?: string;
}

export interface KanbanColumn {
  id: string;
  title: string;
  color?: KanbanColumnColor;
  badge?: ReactNode;
  description?: string;
}

export interface KanbanItem<T = Record<string, unknown>> {
  id: string;
  columnId: string;
  title: string;
  description?: string;
  tags?: string[];
  priority?: KanbanPriority;
  assignee?: KanbanAssignee;
  meta?: ReactNode;
  data?: T;
}

export interface KanbanBoardProps<T = Record<string, unknown>>
  extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  columns: KanbanColumn[];
  items: Array<KanbanItem<T>>;
  onMoveItem?: (itemId: string, toColumnId: string, toIndex?: number) => void;
  onItemClick?: (item: KanbanItem<T>) => void;
  onAddItem?: (columnId: string) => void;
  renderItem?: (item: KanbanItem<T>) => ReactNode;
  size?: KanbanSize;
  emptyColumnText?: string;
  showCounts?: boolean;
}

// ─── Style Maps ───────────────────────────────────────────────────────────────

const SIZE_CLASSES: Record<
  KanbanSize,
  {
    column: string;
    header: string;
    title: string;
    card: string;
    cardTitle: string;
    gap: string;
  }
> = {
  sm: {
    column: "w-64 p-2.5 rounded-xl",
    header: "pb-2",
    title: "text-xs",
    card: "p-2.5 rounded-lg",
    cardTitle: "text-xs",
    gap: "gap-2",
  },
  md: {
    column: "w-76 p-3.5 rounded-2xl",
    header: "pb-3",
    title: "text-sm",
    card: "p-3 rounded-xl",
    cardTitle: "text-sm",
    gap: "gap-2.5",
  },
  lg: {
    column: "w-88 p-4 rounded-2xl",
    header: "pb-3.5",
    title: "text-base",
    card: "p-4 rounded-xl",
    cardTitle: "text-base",
    gap: "gap-3",
  },
};

const COLUMN_DOT_CLASSES: Record<KanbanColumnColor, string> = {
  slate: "bg-slate-400 dark:bg-slate-500",
  primary: "bg-primary",
  emerald: "bg-emerald-500",
  amber: "bg-amber-500",
  violet: "bg-violet-500",
  rose: "bg-rose-500",
  sky: "bg-sky-500",
};

const PRIORITY_CLASSES: Record<KanbanPriority, string> = {
  low: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400",
  medium: "bg-sky-50 text-sky-700 dark:bg-sky-900/30 dark:text-sky-300",
  high: "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
  urgent: "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300",
};

const PRIORITY_LABELS: Record<KanbanPriority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  urgent: "Urgent",
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return (parts[0] ?? "?").slice(0, 2).toUpperCase();
  const first = parts[0]?.[0] ?? "";
  const last = parts[parts.length - 1]?.[0] ?? "";
  return `${first}${last}`.toUpperCase();
}

// ─── Icons ────────────────────────────────────────────────────────────────────

function PlusIcon() {
  return (
    <svg
      className="h-3.5 w-3.5 shrink-0"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M8 3.5v9M3.5 8h9"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ChevronLeftIcon() {
  return (
    <svg
      className="h-3.5 w-3.5 shrink-0"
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
      className="h-3.5 w-3.5 shrink-0"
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

function GripIcon() {
  return (
    <svg
      className="h-3.5 w-3.5 shrink-0"
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
    >
      <circle cx="5.5" cy="4" r="1" />
      <circle cx="10.5" cy="4" r="1" />
      <circle cx="5.5" cy="8" r="1" />
      <circle cx="10.5" cy="8" r="1" />
      <circle cx="5.5" cy="12" r="1" />
      <circle cx="10.5" cy="12" r="1" />
    </svg>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

export function KanbanBoard<T = Record<string, unknown>>({
  columns,
  items,
  onMoveItem,
  onItemClick,
  onAddItem,
  renderItem,
  size = "md",
  emptyColumnText = "No items yet",
  showCounts = true,
  className,
  ...props
}: KanbanBoardProps<T>) {
  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);
  const [dragOverColumnId, setDragOverColumnId] = useState<string | null>(null);
  const [dragOverCard, setDragOverCard] = useState<{
    id: string;
    position: "before" | "after";
  } | null>(null);

  const itemsByColumn = useMemo(() => {
    const map = new Map<string, Array<KanbanItem<T>>>();
    for (const col of columns) {
      map.set(col.id, []);
    }
    for (const item of items) {
      const list = map.get(item.columnId);
      if (list) {
        list.push(item);
      }
    }
    return map;
  }, [columns, items]);

  const clearDragState = useCallback(() => {
    setDraggedItemId(null);
    setDragOverColumnId(null);
    setDragOverCard(null);
  }, []);

  const handleColumnDragOver = useCallback(
    (e: DragEvent<HTMLDivElement>, columnId: string) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
      if (dragOverColumnId !== columnId) {
        setDragOverColumnId(columnId);
      }
    },
    [dragOverColumnId],
  );

  const handleColumnDragLeave = useCallback((e: DragEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setDragOverColumnId(null);
      setDragOverCard(null);
    }
  }, []);

  const handleColumnDrop = useCallback(
    (e: DragEvent<HTMLDivElement>, targetColumnId: string) => {
      e.preventDefault();
      const transferId = e.dataTransfer.getData("text/plain");
      const itemId = transferId || draggedItemId;
      clearDragState();
      if (!itemId || !onMoveItem) return;

      const targetItems = itemsByColumn.get(targetColumnId) ?? [];
      onMoveItem(itemId, targetColumnId, targetItems.length);
    },
    [clearDragState, draggedItemId, itemsByColumn, onMoveItem],
  );

  const handleCardDragOver = useCallback(
    (
      e: DragEvent<HTMLDivElement>,
      targetItemId: string,
      columnId: string,
    ) => {
      e.preventDefault();
      e.stopPropagation();
      e.dataTransfer.dropEffect = "move";

      if (dragOverColumnId !== columnId) {
        setDragOverColumnId(columnId);
      }
      if (draggedItemId === targetItemId) return;

      const rect = e.currentTarget.getBoundingClientRect();
      const position: "before" | "after" =
        e.clientY - rect.top < rect.height / 2 ? "before" : "after";

      if (
        dragOverCard?.id !== targetItemId ||
        dragOverCard.position !== position
      ) {
        setDragOverCard({ id: targetItemId, position });
      }
    },
    [dragOverCard, dragOverColumnId, draggedItemId],
  );

  const handleCardDrop = useCallback(
    (
      e: DragEvent<HTMLDivElement>,
      targetItem: KanbanItem<T>,
      targetColumnId: string,
    ) => {
      e.preventDefault();
      e.stopPropagation();

      const transferId = e.dataTransfer.getData("text/plain");
      const itemId = transferId || draggedItemId;
      clearDragState();

      if (!itemId || !onMoveItem || itemId === targetItem.id) return;

      const rect = e.currentTarget.getBoundingClientRect();
      const position: "before" | "after" =
        e.clientY - rect.top < rect.height / 2 ? "before" : "after";

      const targetItems = (itemsByColumn.get(targetColumnId) ?? []).filter(
        (entry) => entry.id !== itemId,
      );
      const targetIndex = targetItems.findIndex(
        (entry) => entry.id === targetItem.id,
      );
      const insertIndex =
        position === "before"
          ? targetIndex === -1
            ? 0
            : targetIndex
          : targetIndex === -1
            ? targetItems.length
            : targetIndex + 1;

      onMoveItem(itemId, targetColumnId, insertIndex);
    },
    [clearDragState, draggedItemId, itemsByColumn, onMoveItem],
  );

  const tokens = SIZE_CLASSES[size];

  return (
    <div
      role="region"
      aria-label="Kanban board"
      {...props}
      className={cn(
        "flex w-full items-stretch gap-4 overflow-x-auto pb-2 select-none",
        className,
      )}
    >
      {columns.map((column, columnIndex) => {
        const columnItems = itemsByColumn.get(column.id) ?? [];
        const isColumnOver = dragOverColumnId === column.id;
        const prevColumn = columnIndex > 0 ? columns[columnIndex - 1] : undefined;
        const nextColumn =
          columnIndex < columns.length - 1
            ? columns[columnIndex + 1]
            : undefined;
        const dotColor = COLUMN_DOT_CLASSES[column.color ?? "slate"];

        return (
          <div
            key={column.id}
            data-testid={`kanban-column-${column.id}`}
            onDragOver={(e) => handleColumnDragOver(e, column.id)}
            onDragLeave={handleColumnDragLeave}
            onDrop={(e) => handleColumnDrop(e, column.id)}
            className={cn(
              "flex shrink-0 flex-col border transition-all duration-150",
              tokens.column,
              isColumnOver
                ? "border-primary bg-primary/5 ring-2 ring-primary/30 dark:bg-primary/10"
                : "border-slate-200 bg-slate-50/80 dark:border-[#1f2937] dark:bg-[#0d1117]",
            )}
          >
            {/* Column Header */}
            <div
              className={cn(
                "flex shrink-0 items-center justify-between gap-2 border-b border-slate-200/80 dark:border-[#1f2937]",
                tokens.header,
              )}
            >
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className={cn("h-2.5 w-2.5 shrink-0 rounded-full", dotColor)}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3
                      className={cn(
                        "truncate font-semibold text-slate-900 dark:text-white",
                        tokens.title,
                      )}
                    >
                      {column.title}
                    </h3>
                    {showCounts && (
                      <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full border border-slate-200 bg-white px-1.5 text-[11px] font-semibold text-slate-600 dark:border-[#1f2937] dark:bg-[#161b22] dark:text-slate-300">
                        {columnItems.length}
                      </span>
                    )}
                  </div>
                  {column.description && (
                    <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                      {column.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                {column.badge}
                {onAddItem && (
                  <button
                    type="button"
                    onClick={() => onAddItem(column.id)}
                    aria-label={`Add item to ${column.title}`}
                    className="inline-flex h-6 items-center gap-1 rounded-md border border-slate-200 bg-white px-2 text-[11px] font-medium text-slate-600 transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40 dark:border-[#1f2937] dark:bg-[#161b22] dark:text-slate-300 dark:hover:text-primary"
                  >
                    <PlusIcon />
                    <span>Add</span>
                  </button>
                )}
              </div>
            </div>

            {/* Cards List */}
            <div className={cn("mt-3 flex flex-1 flex-col", tokens.gap)}>
              {columnItems.length === 0 ? (
                <div
                  className={cn(
                    "flex min-h-28 flex-1 flex-col items-center justify-center rounded-xl border border-dashed p-4 text-center text-xs transition-colors",
                    isColumnOver
                      ? "border-primary bg-primary/5 text-primary"
                      : "border-slate-200 text-slate-400 dark:border-[#1f2937] dark:text-slate-500",
                  )}
                >
                  {isColumnOver ? "Drop item here" : emptyColumnText}
                </div>
              ) : (
                columnItems.map((item) => {
                  const isDragging = draggedItemId === item.id;
                  const showBefore =
                    dragOverCard?.id === item.id &&
                    dragOverCard.position === "before" &&
                    !isDragging;
                  const showAfter =
                    dragOverCard?.id === item.id &&
                    dragOverCard.position === "after" &&
                    !isDragging;

                  return (
                    <div
                      key={item.id}
                      className="relative"
                      onDragOver={(e) =>
                        handleCardDragOver(e, item.id, column.id)
                      }
                      onDrop={(e) => handleCardDrop(e, item, column.id)}
                    >
                      {showBefore && (
                        <div
                          className="pointer-events-none absolute -top-1.5 right-1 left-1 z-20 flex items-center"
                          aria-hidden="true"
                        >
                          <span className="h-2 w-2 rounded-full bg-primary" />
                          <span className="h-0.5 flex-1 bg-primary" />
                          <span className="h-2 w-2 rounded-full bg-primary" />
                        </div>
                      )}

                      <div
                        draggable={Boolean(onMoveItem)}
                        onDragStart={(e) => {
                          setDraggedItemId(item.id);
                          e.dataTransfer.setData("text/plain", item.id);
                          e.dataTransfer.effectAllowed = "move";
                        }}
                        onDragEnd={clearDragState}
                        onClick={
                          onItemClick ? () => onItemClick(item) : undefined
                        }
                        onKeyDown={(e) => {
                          if (e.target !== e.currentTarget) return;
                          if (
                            onItemClick &&
                            (e.key === "Enter" || e.key === " ")
                          ) {
                            e.preventDefault();
                            onItemClick(item);
                            return;
                          }
                          if (onMoveItem && e.key === "ArrowLeft" && prevColumn) {
                            e.preventDefault();
                            onMoveItem(item.id, prevColumn.id);
                          }
                          if (
                            onMoveItem &&
                            e.key === "ArrowRight" &&
                            nextColumn
                          ) {
                            e.preventDefault();
                            onMoveItem(item.id, nextColumn.id);
                          }
                        }}
                        tabIndex={onItemClick || onMoveItem ? 0 : undefined}
                        role={onItemClick ? "button" : undefined}
                        aria-label={item.title}
                        className={cn(
                          "group border border-slate-200 bg-white shadow-2xs transition-all duration-150 dark:border-[#1f2937] dark:bg-[#161b22]",
                          "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40",
                          tokens.card,
                          onMoveItem && "cursor-grab active:cursor-grabbing",
                          onItemClick &&
                            "cursor-pointer hover:border-primary/40 dark:hover:border-primary/40",
                          isDragging && "scale-[0.98] opacity-40 ring-2 ring-primary/40",
                        )}
                      >
                        {renderItem ? (
                          renderItem(item)
                        ) : (
                          <div className="space-y-2">
                            {/* Top Row: Priority + Quick Move */}
                            {(item.priority || onMoveItem) && (
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-1.5">
                                  {onMoveItem && (
                                    <span
                                      className="text-slate-300 transition-colors group-hover:text-slate-500 dark:text-slate-600 dark:group-hover:text-slate-400"
                                      aria-hidden="true"
                                    >
                                      <GripIcon />
                                    </span>
                                  )}
                                  {item.priority && (
                                    <span
                                      className={cn(
                                        "inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-semibold",
                                        PRIORITY_CLASSES[item.priority],
                                      )}
                                    >
                                      {PRIORITY_LABELS[item.priority]}
                                    </span>
                                  )}
                                </div>

                                {onMoveItem && (
                                  <div className="flex items-center gap-0.5">
                                    {prevColumn && (
                                      <button
                                        type="button"
                                        aria-label={`Move ${item.title} to ${prevColumn.title}`}
                                        title={`Move to ${prevColumn.title}`}
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          onMoveItem(item.id, prevColumn.id);
                                        }}
                                        className="rounded p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40 dark:hover:bg-[#1f2937] dark:hover:text-slate-200"
                                      >
                                        <ChevronLeftIcon />
                                      </button>
                                    )}
                                    {nextColumn && (
                                      <button
                                        type="button"
                                        aria-label={`Move ${item.title} to ${nextColumn.title}`}
                                        title={`Move to ${nextColumn.title}`}
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          onMoveItem(item.id, nextColumn.id);
                                        }}
                                        className="rounded p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40 dark:hover:bg-[#1f2937] dark:hover:text-slate-200"
                                      >
                                        <ChevronRightIcon />
                                      </button>
                                    )}
                                  </div>
                                )}
                              </div>
                            )}

                            {/* Title & Description */}
                            <div>
                              <h4
                                className={cn(
                                  "font-semibold leading-snug text-slate-900 dark:text-slate-100",
                                  tokens.cardTitle,
                                )}
                              >
                                {item.title}
                              </h4>
                              {item.description && (
                                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                  {item.description}
                                </p>
                              )}
                            </div>

                            {/* Tags */}
                            {item.tags && item.tags.length > 0 && (
                              <div className="flex flex-wrap gap-1">
                                {item.tags.map((tag) => (
                                  <span
                                    key={tag}
                                    className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-[#0d1117] dark:text-slate-400"
                                  >
                                    {tag}
                                  </span>
                                ))}
                              </div>
                            )}

                            {/* Footer: Assignee & Meta */}
                            {(item.assignee || item.meta) && (
                              <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2 dark:border-[#1f2937]">
                                {item.assignee ? (
                                  <div className="flex min-w-0 items-center gap-1.5">
                                    {item.assignee.avatar ? (
                                      <img
                                        src={item.assignee.avatar}
                                        alt={item.assignee.name}
                                        className="h-5 w-5 shrink-0 rounded-full object-cover"
                                      />
                                    ) : (
                                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-semibold text-primary">
                                        {getInitials(item.assignee.name)}
                                      </span>
                                    )}
                                    <span className="truncate text-[11px] font-medium text-slate-600 dark:text-slate-400">
                                      {item.assignee.name}
                                    </span>
                                  </div>
                                ) : (
                                  <span />
                                )}
                                {item.meta && (
                                  <div className="shrink-0 text-[11px] text-slate-500 dark:text-slate-400">
                                    {item.meta}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {showAfter && (
                        <div
                          className="pointer-events-none absolute right-1 -bottom-1.5 left-1 z-20 flex items-center"
                          aria-hidden="true"
                        >
                          <span className="h-2 w-2 rounded-full bg-primary" />
                          <span className="h-0.5 flex-1 bg-primary" />
                          <span className="h-2 w-2 rounded-full bg-primary" />
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
