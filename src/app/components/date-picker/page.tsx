"use client";

import { useState } from "react";
import { DocsPageLayout, CliInstallBlock } from "@/features/docs/components";
import { getStorybookComponentUrl } from "@/features/docs/lib/storybook";
import { CodeBlock } from "@/features/cookbook/components/CodeBlock";
import { UI_TEMPLATES } from "@/lib/ui-templates.generated";
import { cn } from "@/shared/utils/cn";
import { DatePicker, type DatePickerSize } from "@/ui/DatePicker";

const TOC_ITEMS = [
  { label: "Live Demo", href: "#demo" },
  { label: "Code Snippet", href: "#snippet" },
  { label: "Copy-Paste", href: "#copy-paste" },
  { label: "Props", href: "#props" },
];

const STORYBOOK_HREF = getStorybookComponentUrl("date-picker");
const SIZES: DatePickerSize[] = ["sm", "md", "lg"];

const CODE_SNIPPET = `import { DatePicker } from "@/ui/DatePicker";

// Single date with Today / Clear quick actions
<DatePicker
  label="Launch date"
  description="Select the deployment day."
  value={value}
  onChange={setValue}
/>

// Birthdate with fast Year jump (1950..present)
<DatePicker
  label="Date of birth"
  fromYear={1950}
  toYear={new Date().getFullYear()}
  weekStartsOn={1}
  value={birthDate}
  onChange={setBirthDate}
/>

// Range mode with Done footer action
<DatePicker
  label="Sprint window"
  mode="range"
  onChange={setRange}
/>`;

const COPY_PASTE_SNIPPET = UI_TEMPLATES.DatePicker ?? "";

const PROPS_ROWS = [
  { prop: "label", type: "string", default: "—", description: "Optional label displayed above the date picker." },
  { prop: "description", type: "string", default: "—", description: "Helper text shown below the field when there is no error." },
  { prop: "error", type: "string", default: "—", description: "Error message that replaces helper text and applies error styling." },
  { prop: "value", type: "string", default: "—", description: "Controlled value as an ISO date string (YYYY-MM-DD, range, or comma-separated dates)." },
  { prop: "defaultValue", type: "string", default: "—", description: "Initial value for uncontrolled usage." },
  { prop: "onChange", type: "(value: string) => void", default: "—", description: "Callback fired when a date is selected or cleared." },
  { prop: "mode", type: '"single" | "range" | "multiple"', default: '"single"', description: "Selection mode passed to the underlying Calendar." },
  { prop: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Controls trigger height, padding, icon size, and typography." },
  { prop: "fromYear", type: "number", default: "currentYear - 100", description: "Earliest selectable year in the header year jump grid." },
  { prop: "toYear", type: "number", default: "currentYear + 20", description: "Latest selectable year in the header year jump grid." },
  { prop: "fromDate", type: "Date", default: "—", description: "Earliest selectable date bound." },
  { prop: "toDate", type: "Date", default: "—", description: "Latest selectable date bound." },
  { prop: "disabledDates", type: "DisabledDate | DisabledDate[]", default: "—", description: "Specific dates or predicate functions to disable." },
  { prop: "weekStartsOn", type: "0 | 1", default: "0", description: "First day of week: 0 (Sunday) or 1 (Monday)." },
  { prop: "clearable", type: "boolean", default: "true", description: "Shows inline clear button and footer Clear action when a value is present." },
  { prop: "showFooterActions", type: "boolean", default: "true", description: "Renders the Today / Clear / Done quick action bar below the calendar." },
  { prop: "placeholder", type: "string", default: '"Pick a date"', description: "Placeholder text shown when no date is selected." },
  { prop: "className", type: "string", default: "—", description: "Additional classes merged into the root wrapper." },
];

export default function DatePickerDocPage() {
  const [value, setValue] = useState("2026-04-10");
  const [birthDate, setBirthDate] = useState("1996-08-17");
  const [size, setSize] = useState<DatePickerSize>("md");

  return (
    <DocsPageLayout tocItems={TOC_ITEMS}>
      <div className="max-w-4xl">
        <nav className="mb-8 flex items-center gap-2 text-sm font-medium text-slate-500">
          <span className="cursor-pointer transition-colors hover:text-primary">Components</span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="cursor-pointer transition-colors hover:text-primary">Form</span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="text-slate-900 dark:text-white">Date Picker</span>
        </nav>

        <div className="mb-12">
          <h1 className="mb-4 text-4xl font-black tracking-tight text-slate-900 dark:text-white md:text-5xl">
            Date Picker
          </h1>
          <p className="text-lg leading-relaxed text-slate-600 dark:text-slate-400">
            An adaptive date input powered by <code>AdaptivePopover</code> and{" "}
            <code>Calendar</code>. Renders an auto-flipping portaled popover on desktop and a
            touch-friendly BottomSheet on mobile, complete with 1-click Month/Year jumping and
            Today/Clear quick actions.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {["Adaptive Overlay", "Month/Year Jump", "Quick Actions", "Dark Mode", "3 Modes"].map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 dark:border-[#1f2937] dark:bg-[#161b22] dark:text-slate-400"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <CliInstallBlock name="date-picker" />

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

          <div className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-xs dark:border-[#1f2937] dark:bg-[#161b22]">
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

            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Single mode + Quick Clear
                </p>
                <DatePicker
                  label="Launch date"
                  description="Select the deployment day."
                  size={size}
                  value={value}
                  onChange={setValue}
                />
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Birthdate (Year Jump 1950+)
                </p>
                <DatePicker
                  label="Date of birth"
                  description="Click the year pill inside the calendar to jump."
                  size={size}
                  fromYear={1950}
                  toYear={new Date().getFullYear()}
                  weekStartsOn={1}
                  value={birthDate}
                  onChange={setBirthDate}
                />
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Range mode
                </p>
                <DatePicker
                  label="Date range"
                  size={size}
                  mode="range"
                  placeholder="Select a range"
                />
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Error state
                </p>
                <DatePicker
                  label="Publish window"
                  size={size}
                  error="Please choose a valid date in the future."
                />
              </div>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              Launch date: <code className="font-mono text-primary">{value || "(cleared)"}</code> ·
              Birthdate: <code className="font-mono text-primary">{birthDate || "(cleared)"}</code>
            </p>
          </div>
        </section>

        <section id="snippet" className="mb-16">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-primary/10 text-primary">
              <span className="text-sm font-bold">02</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Code Snippet</h2>
          </div>
          <CodeBlock filename="src/ui/DatePicker.tsx" copyText={CODE_SNIPPET}>
            {CODE_SNIPPET}
          </CodeBlock>
        </section>

        <section id="copy-paste" className="mb-16">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-primary/10 text-primary">
              <span className="text-sm font-bold">03</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              Copy-Paste (Single File)
            </h2>
          </div>
          <CodeBlock filename="DatePicker.tsx" copyText={COPY_PASTE_SNIPPET}>
            {COPY_PASTE_SNIPPET}
          </CodeBlock>
        </section>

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
                  {["Prop", "Type", "Default", "Description"].map((h) => (
                    <th
                      key={h}
                      className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
                    >
                      {h}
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
