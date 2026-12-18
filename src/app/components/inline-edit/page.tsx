"use client";

import { useState } from "react";
import { DocsPageLayout, CliInstallBlock } from "@/features/docs/components";
import { getStorybookComponentUrl } from "@/features/docs/lib/storybook";
import { CodeBlock } from "@/features/cookbook/components/CodeBlock";
import { UI_TEMPLATES } from "@/lib/ui-templates.generated";
import { cn } from "@/shared/utils/cn";
import {
  InlineEdit,
  type InlineEditOption,
  type InlineEditSize,
} from "@/ui/InlineEdit";

// ─── Constants ────────────────────────────────────────────────────────────────

const TOC_ITEMS = [
  { label: "Live Demo", href: "#demo" },
  { label: "Code Snippet", href: "#snippet" },
  { label: "Copy-Paste", href: "#copy-paste" },
  { label: "Props", href: "#props" },
];

const STORYBOOK_HREF = getStorybookComponentUrl("inline-edit");
const SIZES: InlineEditSize[] = ["sm", "md", "lg"];

const STATUS_OPTIONS: InlineEditOption[] = [
  { label: "Backlog", value: "backlog" },
  { label: "In Progress", value: "in-progress" },
  { label: "In Review", value: "in-review" },
  { label: "Shipped", value: "shipped" },
];

const CODE_SNIPPET = `import { InlineEdit } from "@/ui/InlineEdit";

// 1. Click-to-edit text cell (Enter or blur commits, Escape cancels)
<InlineEdit
  value={row.title}
  placeholder="Untitled task"
  onCommit={(nextTitle) => updateRow(row.id, { title: nextTitle })}
  ariaLabel="Task title"
/>

// 2. Borderless select cell (commits immediately on selection)
<InlineEdit
  mode="select"
  size="sm"
  value={row.status}
  options={[
    { label: "In Progress", value: "in-progress" },
    { label: "Shipped", value: "shipped" },
  ]}
  onCommit={(nextStatus) => updateRow(row.id, { status: nextStatus })}
  ariaLabel="Task status"
/>`;

const COPY_PASTE_SNIPPET = UI_TEMPLATES.InlineEdit ?? "";

const PROPS_ROWS = [
  { prop: "value", type: "string", default: "—", description: "Controlled text or option value." },
  { prop: "defaultValue", type: "string", default: '""', description: "Initial value when rendered uncontrolled." },
  { prop: "onCommit", type: "(nextValue: string) => void", default: "—", description: "Called when the value changes and is committed via Enter, blur, or select change." },
  { prop: "onCancel", type: "() => void", default: "—", description: "Called when editing is cancelled with Escape (restores previous value without committing)." },
  { prop: "mode", type: '"text" | "select"', default: '"text"', description: "Switches between click-to-edit text input and borderless immediate-commit select dropdown." },
  { prop: "inputType", type: '"text" | "number" | "tel" | "email" | "url"', default: '"text"', description: "Native HTML input type applied when mode is \"text\"." },
  { prop: "options", type: "InlineEditOption[]", default: "[]", description: "Dropdown options ({ label, value, disabled? }) used when mode is \"select\"." },
  { prop: "placeholder", type: "string", default: '"Empty"', description: "Muted italic placeholder shown when the value is empty." },
  { prop: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Controls matched cell/input height and typography without layout shift." },
  { prop: "disabled", type: "boolean", default: "false", description: "Locks editing and hides hover affordance icons." },
  { prop: "selectOnFocus", type: "boolean", default: "true", description: "Automatically selects existing text when entering edit mode." },
  { prop: "ariaLabel", type: "string", default: "—", description: "Accessible label applied to the idle trigger button, text input, or select element." },
  { prop: "className", type: "string", default: "—", description: "Extra classes merged into the root element." },
];

interface TaskRow {
  id: string;
  task: string;
  ownerEmail: string;
  points: string;
  status: string;
}

const INITIAL_TASKS: TaskRow[] = [
  {
    id: "RP-101",
    task: "DOM-backed overlay scroll lock",
    ownerEmail: "ada@reactprinciples.dev",
    points: "3",
    status: "shipped",
  },
  {
    id: "RP-102",
    task: "Spreadsheet inline cell editor",
    ownerEmail: "grace@reactprinciples.dev",
    points: "5",
    status: "in-progress",
  },
  {
    id: "RP-103",
    task: "Fullscreen image lightbox modal",
    ownerEmail: "alan@reactprinciples.dev",
    points: "5",
    status: "in-review",
  },
  {
    id: "RP-104",
    task: "",
    ownerEmail: "linus@reactprinciples.dev",
    points: "2",
    status: "backlog",
  },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function InlineEditDocPage() {
  const [size, setSize] = useState<InlineEditSize>("sm");
  const [readOnly, setReadOnly] = useState(false);
  const [sprintTitle, setSprintTitle] = useState("Sprint 14 — UI Primitives Track");
  const [tasks, setTasks] = useState<TaskRow[]>(INITIAL_TASKS);
  const [lastEvent, setLastEvent] = useState<string>("Click any cell below to edit in place.");

  const updateTask = (
    id: string,
    field: keyof Omit<TaskRow, "id">,
    nextValue: string,
  ) => {
    setTasks((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: nextValue } : row)),
    );
    setLastEvent(`Committed ${id}.${field} → "${nextValue || "(empty)"}"`);
  };

  return (
    <DocsPageLayout tocItems={TOC_ITEMS}>
      <div className="max-w-4xl">
        {/* Breadcrumb */}
        <nav className="mb-8 flex items-center gap-2 text-sm font-medium text-slate-500">
          <span className="cursor-pointer transition-colors hover:text-primary">Components</span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="cursor-pointer transition-colors hover:text-primary">Forms</span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="text-slate-900 dark:text-white">Inline Edit</span>
        </nav>

        {/* Header */}
        <div className="mb-12">
          <h1 className="mb-4 text-4xl font-black tracking-tight text-slate-900 dark:text-white md:text-5xl">
            Inline Edit
          </h1>
          <p className="text-lg leading-relaxed text-slate-600 dark:text-slate-400">
            A zero-layout-shift click-to-edit primitive for spreadsheet cells, data tables, and
            editable document headings. Supports keyboard commit/cancel in text mode and instant
            borderless selection in select mode.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {["Accessible", "Dark Mode", "Zero Layout Shift", "Text & Select Modes", "Table Ready"].map(
              (tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 dark:border-[#1f2937] dark:bg-[#161b22] dark:text-slate-400"
                >
                  {tag}
                </span>
              ),
            )}
          </div>
        </div>

        <CliInstallBlock name="inline-edit" />

        {/* 01 Live Demo */}
        <section id="demo" className="mb-16">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-primary/10 text-primary">
              <span className="text-sm font-bold">01</span>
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

          <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-xs dark:border-[#1f2937] dark:bg-[#161b22]">
            {/* Controls */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Cell Size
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
                  onClick={() => setReadOnly((prev) => !prev)}
                  className={cn(
                    "rounded-lg px-3 py-1 text-xs font-semibold transition-all",
                    readOnly
                      ? "bg-primary text-white"
                      : "bg-slate-100 text-slate-600 dark:bg-[#1f2937] dark:text-slate-400",
                  )}
                >
                  Disabled: {readOnly ? "On" : "Off"}
                </button>
              </div>

              <span className="rounded-md bg-slate-100 px-2.5 py-1 font-mono text-xs text-slate-600 dark:bg-[#0d1117] dark:text-slate-300">
                {lastEvent}
              </span>
            </div>

            {/* Document Title Inline Edit */}
            <div className="rounded-lg border border-slate-100 bg-slate-50/60 p-3 dark:border-[#1f2937] dark:bg-[#0d1117]/60">
              <span className="mb-1 block px-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Editable Sprint Heading
              </span>
              <InlineEdit
                size="lg"
                disabled={readOnly}
                value={sprintTitle}
                placeholder="Untitled sprint"
                ariaLabel="Sprint heading"
                onCommit={(next) => {
                  setSprintTitle(next);
                  setLastEvent(`Committed heading → "${next}"`);
                }}
                onCancel={() => setLastEvent("Cancelled heading edit (Escape)")}
                className="font-semibold"
              />
            </div>

            {/* Interactive Spreadsheet Table */}
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-[#1f2937]">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 dark:border-[#1f2937] dark:bg-[#0d1117]">
                  <tr>
                    <th className="w-24 whitespace-nowrap px-3 py-2.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      ID
                    </th>
                    <th className="min-w-[230px] px-3 py-2.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      Task Summary
                    </th>
                    <th className="min-w-[210px] px-3 py-2.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      Assignee Email
                    </th>
                    <th className="w-20 min-w-[76px] whitespace-nowrap px-3 py-2.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      Points
                    </th>
                    <th className="w-44 min-w-[164px] whitespace-nowrap px-3 py-2.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white dark:divide-[#1f2937] dark:bg-[#0d1117]">
                  {tasks.map((row) => (
                    <tr key={row.id} className="transition-colors hover:bg-slate-50/40 dark:hover:bg-[#161b22]/40">
                      <td className="whitespace-nowrap px-3 py-2 font-mono text-xs text-slate-500 dark:text-slate-400">
                        {row.id}
                      </td>
                      <td className="p-1.5">
                        <InlineEdit
                          size={size}
                          disabled={readOnly}
                          value={row.task}
                          placeholder="Click to add task..."
                          ariaLabel={`Task summary for ${row.id}`}
                          onCommit={(val) => updateTask(row.id, "task", val)}
                          onCancel={() => setLastEvent(`Cancelled edit on ${row.id}.task`)}
                        />
                      </td>
                      <td className="p-1.5">
                        <InlineEdit
                          size={size}
                          disabled={readOnly}
                          inputType="email"
                          value={row.ownerEmail}
                          placeholder="Add email"
                          ariaLabel={`Assignee email for ${row.id}`}
                          onCommit={(val) => updateTask(row.id, "ownerEmail", val)}
                          onCancel={() => setLastEvent(`Cancelled edit on ${row.id}.ownerEmail`)}
                        />
                      </td>
                      <td className="p-1.5">
                        <InlineEdit
                          size={size}
                          disabled={readOnly}
                          inputType="number"
                          value={row.points}
                          placeholder="0"
                          ariaLabel={`Story points for ${row.id}`}
                          onCommit={(val) => updateTask(row.id, "points", val)}
                          onCancel={() => setLastEvent(`Cancelled edit on ${row.id}.points`)}
                        />
                      </td>
                      <td className="p-1.5">
                        <InlineEdit
                          mode="select"
                          size={size}
                          disabled={readOnly}
                          value={row.status}
                          options={STATUS_OPTIONS}
                          ariaLabel={`Status for ${row.id}`}
                          onCommit={(val) => updateTask(row.id, "status", val)}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* 02 Code Snippet */}
        <section id="snippet" className="mb-16">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-primary/10 text-primary">
              <span className="text-sm font-bold">02</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Code Snippet</h2>
          </div>
          <CodeBlock filename="src/ui/InlineEdit.tsx" copyText={CODE_SNIPPET}>
            {CODE_SNIPPET}
          </CodeBlock>
        </section>

        {/* 03 Copy-Paste */}
        <section id="copy-paste" className="mb-16">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-primary/10 text-primary">
              <span className="text-sm font-bold">03</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              Copy-Paste (Single File)
            </h2>
          </div>
          <CodeBlock filename="InlineEdit.tsx" copyText={COPY_PASTE_SNIPPET}>
            {COPY_PASTE_SNIPPET}
          </CodeBlock>
        </section>

        {/* 04 Props */}
        <section id="props" className="mb-16">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-primary/10 text-primary">
              <span className="text-sm font-bold">04</span>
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
                      <code className="font-mono text-xs font-semibold text-primary">
                        {row.prop}
                      </code>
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
