"use client";

import { useState } from "react";
import { DocsPageLayout, CliInstallBlock } from "@/features/docs/components";
import { getStorybookComponentUrl } from "@/features/docs/lib/storybook";
import { CodeBlock } from "@/features/cookbook/components/CodeBlock";
import { UI_TEMPLATES } from "@/lib/ui-templates.generated";
import { cn } from "@/shared/utils/cn";
import {
  KanbanBoard,
  type KanbanColumn,
  type KanbanItem,
  type KanbanSize,
} from "@/ui/KanbanBoard";

const TOC_ITEMS = [
  { label: "Theme Preview", href: "#comparison" },
  { label: "Live Demo", href: "#demo" },
  { label: "Code Snippet", href: "#snippet" },
  { label: "Copy-Paste", href: "#copy-paste" },
  { label: "Props", href: "#props" },
];

const STORYBOOK_HREF = getStorybookComponentUrl("kanbanboard");
const SIZES: KanbanSize[] = ["sm", "md", "lg"];

const DEMO_COLUMNS: KanbanColumn[] = [
  { id: "backlog", title: "Backlog", color: "slate", description: "Planned specs" },
  { id: "in-progress", title: "In Progress", color: "amber", description: "Active build" },
  { id: "done", title: "Done", color: "emerald", description: "Verified & shipped" },
];

const INITIAL_ITEMS: KanbanItem[] = [
  {
    id: "k-1",
    columnId: "backlog",
    title: "Audit keyboard navigation",
    description: "Ensure ArrowLeft/ArrowRight moves cards between columns.",
    priority: "medium",
    tags: ["A11y", "UX"],
    assignee: { name: "Singgih" },
    meta: "2d",
  },
  {
    id: "k-2",
    columnId: "in-progress",
    title: "Extract KanbanBoard primitive",
    description: "Native HTML5 DnD with clean drop indicators.",
    priority: "urgent",
    tags: ["UI Kit"],
    assignee: { name: "Oyen" },
    meta: "Today",
  },
  {
    id: "k-3",
    columnId: "done",
    title: "Dark mode token alignment",
    priority: "low",
    tags: ["Tokens"],
    assignee: { name: "Bubu" },
    meta: "v1.0",
  },
];

const CODE_SNIPPET = `import { useState } from "react";
import { KanbanBoard, type KanbanColumn, type KanbanItem } from "@/ui/KanbanBoard";

const columns: KanbanColumn[] = [
  { id: "todo", title: "To Do", color: "slate" },
  { id: "doing", title: "In Progress", color: "amber" },
  { id: "done", title: "Done", color: "emerald" },
];

export function ProjectBoard() {
  const [items, setItems] = useState<KanbanItem[]>([
    { id: "1", columnId: "todo", title: "Ship UI Kit", priority: "high", tags: ["UI"] },
  ]);

  const handleMoveItem = (itemId: string, toColumnId: string) => {
    setItems((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, columnId: toColumnId } : item)),
    );
  };

  return (
    <KanbanBoard
      columns={columns}
      items={items}
      onMoveItem={handleMoveItem}
      onAddItem={(colId) => console.warn("Add to", colId)}
    />
  );
}`;

const COPY_PASTE_SNIPPET = UI_TEMPLATES.KanbanBoard ?? "";

const PROPS_ROWS = [
  { prop: "columns", type: "KanbanColumn[]", default: "—", description: "Ordered column definitions ({ id, title, color?, badge?, description? })." },
  { prop: "items", type: "KanbanItem<T>[]", default: "—", description: "Board items mapped to columns via columnId." },
  { prop: "onMoveItem", type: "(itemId: string, toColumnId: string, toIndex?: number) => void", default: "—", description: "Callback fired on drag-and-drop, arrow key move, or chevron button move." },
  { prop: "onItemClick", type: "(item: KanbanItem<T>) => void", default: "—", description: "Makes cards clickable and fires with the clicked item." },
  { prop: "onAddItem", type: "(columnId: string) => void", default: "—", description: "Renders an Add button in each column header when provided." },
  { prop: "renderItem", type: "(item: KanbanItem<T>) => ReactNode", default: "—", description: "Optional custom card body renderer." },
  { prop: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Controls column width, card padding, and typography scale." },
  { prop: "emptyColumnText", type: "string", default: '"No items yet"', description: "Placeholder text shown inside empty columns." },
  { prop: "showCounts", type: "boolean", default: "true", description: "Displays item count badges next to column titles." },
  { prop: "className", type: "string", default: "—", description: "Additional classes merged into the board scroll container." },
];

function ThemedKanbanPreview({ dark }: { dark: boolean }) {
  return (
    <div
      className={cn(
        "rounded-xl border p-4",
        dark
          ? "border-[#1f2937] bg-[#0d1117] text-white"
          : "border-slate-200 bg-slate-50 text-slate-900",
      )}
    >
      <div className="grid grid-cols-2 gap-3">
        <div
          className={cn(
            "rounded-xl border p-3",
            dark ? "border-[#1f2937] bg-[#0d1117]" : "border-slate-200 bg-slate-50/80",
          )}
        >
          <div className="mb-2.5 flex items-center gap-2 border-b pb-2 border-slate-200/80 dark:border-[#1f2937]">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            <span className="text-xs font-semibold">In Progress</span>
            <span
              className={cn(
                "ml-auto rounded-full border px-1.5 text-[10px] font-semibold",
                dark ? "border-[#1f2937] bg-[#161b22] text-slate-300" : "border-slate-200 bg-white text-slate-600",
              )}
            >
              1
            </span>
          </div>
          <div
            className={cn(
              "rounded-lg border p-2.5 shadow-2xs",
              dark ? "border-[#1f2937] bg-[#161b22]" : "border-slate-200 bg-white",
            )}
          >
            <span className="inline-block rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-500">
              High
            </span>
            <p className="mt-1.5 text-xs font-semibold">Build UI Kit</p>
            <p className={cn("mt-0.5 text-[11px]", dark ? "text-slate-400" : "text-slate-500")}>
              Drag & drop ready
            </p>
          </div>
        </div>

        <div
          className={cn(
            "rounded-xl border p-3",
            dark ? "border-[#1f2937] bg-[#0d1117]" : "border-slate-200 bg-slate-50/80",
          )}
        >
          <div className="mb-2.5 flex items-center gap-2 border-b pb-2 border-slate-200/80 dark:border-[#1f2937]">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span className="text-xs font-semibold">Done</span>
            <span
              className={cn(
                "ml-auto rounded-full border px-1.5 text-[10px] font-semibold",
                dark ? "border-[#1f2937] bg-[#161b22] text-slate-300" : "border-slate-200 bg-white text-slate-600",
              )}
            >
              0
            </span>
          </div>
          <div
            className={cn(
              "flex h-20 items-center justify-center rounded-lg border border-dashed text-[11px]",
              dark ? "border-[#1f2937] text-slate-500" : "border-slate-200 text-slate-400",
            )}
          >
            Drop item here
          </div>
        </div>
      </div>
    </div>
  );
}

export default function KanbanBoardDocPage() {
  const [items, setItems] = useState<KanbanItem[]>(INITIAL_ITEMS);
  const [size, setSize] = useState<KanbanSize>("md");
  const [showCounts, setShowCounts] = useState(true);

  const handleMoveItem = (
    itemId: string,
    toColumnId: string,
    toIndex?: number,
  ) => {
    setItems((prev) => {
      const moving = prev.find((item) => item.id === itemId);
      if (!moving) return prev;
      const without = prev.filter((item) => item.id !== itemId);
      const updated = { ...moving, columnId: toColumnId };

      if (toIndex === undefined) {
        return [...without, updated];
      }

      const targetCol = without.filter((item) => item.columnId === toColumnId);
      const others = without.filter((item) => item.columnId !== toColumnId);
      const clamped = Math.max(0, Math.min(toIndex, targetCol.length));
      targetCol.splice(clamped, 0, updated);
      return [...others, ...targetCol];
    });
  };

  const handleAddItem = (columnId: string) => {
    setItems((prev) => [
      ...prev,
      {
        id: `k-${Date.now()}`,
        columnId,
        title: `New task #${prev.length + 1}`,
        priority: "medium",
        tags: ["Task"],
      },
    ]);
  };

  return (
    <DocsPageLayout tocItems={TOC_ITEMS}>
      <div className="max-w-4xl">
        <nav className="mb-8 flex items-center gap-2 text-sm font-medium text-slate-500">
          <span className="cursor-pointer transition-colors hover:text-primary">Components</span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="cursor-pointer transition-colors hover:text-primary">Data Display</span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="text-slate-900 dark:text-white">KanbanBoard</span>
        </nav>

        <div className="mb-12">
          <h1 className="mb-4 text-4xl font-black tracking-tight text-slate-900 dark:text-white md:text-5xl">
            KanbanBoard
          </h1>
          <p className="text-lg leading-relaxed text-slate-600 dark:text-slate-400">
            Data-driven Kanban board with native HTML5 drag-and-drop between columns,
            insertion drop guides, keyboard arrow navigation, and accessible quick-move controls.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {["Accessible", "Dark Mode", "3 Sizes", "Drag & Drop", "Keyboard Nav"].map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 dark:border-[#1f2937] dark:bg-[#161b22] dark:text-slate-400"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <CliInstallBlock name="kanban-board" />

        <section id="comparison" className="mb-16">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-primary/10 text-primary">
              <span className="text-sm font-bold">01</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Theme Preview</h2>
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <div>
              <div className="mb-3 flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-amber-400 shadow-xs shadow-amber-300" />
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Light</span>
              </div>
              <ThemedKanbanPreview dark={false} />
            </div>
            <div>
              <div className="mb-3 flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-indigo-500 shadow-xs shadow-indigo-400" />
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Dark</span>
              </div>
              <ThemedKanbanPreview dark />
            </div>
          </div>
        </section>

        <section id="demo" className="mb-16">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-primary/10 text-primary">
              <span className="text-sm font-bold">02</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Live Demo</h2>
          </div>

          <a
            href={STORYBOOK_HREF}
            target="_blank"
            rel="noopener noreferrer"
            className="animate-fade-in mb-4 flex w-full items-center gap-3 rounded-lg border border-[#FF4785]/20 bg-[#FF4785]/5 px-4 py-3 transition-opacity hover:opacity-80"
          >
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FF4785] opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#FF4785]" />
            </span>
            <p className="flex-1 text-xs text-slate-500 dark:text-slate-400">
              Explore all variants and interactive states in Storybook.
            </p>
            <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-[#FF4785]">
              Open Storybook
              <span className="material-symbols-outlined text-[13px]">open_in_new</span>
            </span>
          </a>

          <div className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-xs dark:border-[#1f2937] dark:bg-[#161b22]">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Size
                </span>
                <div className="flex gap-1.5">
                  {SIZES.map((entry) => (
                    <button
                      key={entry}
                      type="button"
                      onClick={() => setSize(entry)}
                      className={cn(
                        "rounded-lg px-3 py-1 text-xs font-semibold transition-all",
                        size === entry
                          ? "bg-primary text-white"
                          : "bg-slate-100 text-slate-600 dark:bg-[#1f2937] dark:text-slate-400",
                      )}
                    >
                      {entry}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowCounts((prev) => !prev)}
                className={cn(
                  "rounded-lg px-3 py-1 text-xs font-semibold transition-all",
                  showCounts
                    ? "bg-primary text-white"
                    : "bg-slate-100 text-slate-600 dark:bg-[#1f2937] dark:text-slate-400",
                )}
              >
                Show counts
              </button>
            </div>

            <KanbanBoard
              columns={DEMO_COLUMNS}
              items={items}
              size={size}
              showCounts={showCounts}
              onMoveItem={handleMoveItem}
              onAddItem={handleAddItem}
            />
          </div>
        </section>

        <section id="snippet" className="mb-16">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-primary/10 text-primary">
              <span className="text-sm font-bold">03</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Code Snippet</h2>
          </div>
          <CodeBlock filename="src/ui/KanbanBoard.tsx" copyText={CODE_SNIPPET}>
            {CODE_SNIPPET}
          </CodeBlock>
        </section>

        <section id="copy-paste" className="mb-16">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-primary/10 text-primary">
              <span className="text-sm font-bold">04</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              Copy-Paste (Single File)
            </h2>
          </div>
          <CodeBlock filename="KanbanBoard.tsx" copyText={COPY_PASTE_SNIPPET}>
            {COPY_PASTE_SNIPPET}
          </CodeBlock>
        </section>

        <section id="props" className="mb-16">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-primary/10 text-primary">
              <span className="text-sm font-bold">05</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Props</h2>
          </div>
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-[#1f2937]">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 dark:border-[#1f2937] dark:bg-[#161b22]">
                <tr>
                  {["Prop", "Type", "Default", "Description"].map((heading) => (
                    <th
                      key={heading}
                      className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white dark:divide-[#1f2937] dark:bg-[#0d1117]">
                {PROPS_ROWS.map((row) => (
                  <tr
                    key={row.prop}
                    className="transition-colors hover:bg-slate-50 dark:hover:bg-[#161b22]"
                  >
                    <td className="px-4 py-3">
                      <code className="font-mono text-xs font-semibold text-primary">{row.prop}</code>
                    </td>
                    <td className="max-w-[240px] px-4 py-3">
                      <code className="wrap-break-word font-mono text-xs text-slate-600 dark:text-slate-400">
                        {row.type}
                      </code>
                    </td>
                    <td className="px-4 py-3">
                      <code className="font-mono text-xs text-slate-500 dark:text-slate-400">
                        {row.default}
                      </code>
                    </td>
                    <td className="px-4 py-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {row.description}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </DocsPageLayout>
  );
}
