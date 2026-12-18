"use client";

import { useState } from "react";
import { DocsPageLayout, CliInstallBlock } from "@/features/docs/components";
import { getStorybookComponentUrl } from "@/features/docs/lib/storybook";
import { CodeBlock } from "@/features/cookbook/components/CodeBlock";
import { UI_TEMPLATES } from "@/lib/ui-templates.generated";
import { cn } from "@/shared/utils/cn";
import { Calendar } from "@/ui/Calendar";
import type {
  CalendarCaptionLayout,
  CalendarMode,
  CalendarSelected,
  CalendarWeekStartsOn,
} from "@/ui/Calendar";

const TOC_ITEMS = [
  { label: "Theme Preview", href: "#comparison" },
  { label: "Live Demo", href: "#demo" },
  { label: "Code Snippet", href: "#snippet" },
  { label: "Copy-Paste", href: "#copy-paste" },
  { label: "Props", href: "#props" },
];

const STORYBOOK_HREF = getStorybookComponentUrl("calendar");

const MODES: Array<{ mode: CalendarMode; label: string }> = [
  { mode: "single", label: "Single" },
  { mode: "range", label: "Range" },
  { mode: "multiple", label: "Multiple" },
];

const CODE_SNIPPET = `import { Calendar } from "@/ui/Calendar";

// Interactive Month & Year pills (default captionLayout="buttons")
<Calendar
  mode="single"
  selected={selectedDate}
  onSelect={setSelectedDate}
/>

// Birthdate picker with year bounds & Monday-first week
<Calendar
  mode="single"
  fromYear={1940}
  toYear={new Date().getFullYear()}
  weekStartsOn={1}
  selected={birthDate}
  onSelect={setBirthDate}
/>

// Range selection
<Calendar
  mode="range"
  selected={dateRange}
  onSelect={setDateRange}
/>`;

const COPY_PASTE_SNIPPET = UI_TEMPLATES.Calendar ?? "";

const PROPS_ROWS = [
  { prop: "mode", type: '"single" | "range" | "multiple"', default: '"single"', description: "Controls single date, range, or multi-date selection behavior." },
  { prop: "selected", type: "Date | DateRange | Date[]", default: "—", description: "Controlled selected date(s). Pair with onSelect." },
  { prop: "defaultSelected", type: "Date | DateRange | Date[]", default: "—", description: "Initial selection for uncontrolled usage." },
  { prop: "onSelect", type: "(date: CalendarSelected) => void", default: "—", description: "Callback fired when a date selection changes." },
  { prop: "captionLayout", type: '"buttons" | "label"', default: '"buttons"', description: "Renders clickable Month and Year header pills that open 3x4 month and scrollable year grids, or a static text label." },
  { prop: "fromYear", type: "number", default: "currentYear - 100", description: "Earliest year displayed in the interactive year grid." },
  { prop: "toYear", type: "number", default: "currentYear + 20", description: "Latest year displayed in the interactive year grid." },
  { prop: "weekStartsOn", type: "0 | 1", default: "0", description: "First day of the week: 0 for Sunday, 1 for Monday." },
  { prop: "defaultMonth", type: "Date", default: "Today", description: "Initial month displayed on mount." },
  { prop: "month", type: "Date", default: "—", description: "Controlled displayed month. Pair with onMonthChange." },
  { prop: "onMonthChange", type: "(month: Date) => void", default: "—", description: "Callback fired whenever the visible month or year changes." },
  { prop: "disabled", type: "DisabledDate | DisabledDate[]", default: "—", description: "Dates to disable (Date object, predicate function, or array)." },
  { prop: "fromDate", type: "Date", default: "—", description: "Earliest selectable calendar date." },
  { prop: "toDate", type: "Date", default: "—", description: "Latest selectable calendar date." },
  { prop: "showOutsideDays", type: "boolean", default: "true", description: "Whether to render trailing/leading days from adjacent months." },
  { prop: "className", type: "string", default: "—", description: "Additional classes merged into the root container." },
];

function ThemedCalendarPreview({ theme }: { theme: "light" | "dark" }) {
  const isDark = theme === "dark";
  const weekdays = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
  const sampleDays = [
    { day: 13, type: "normal" as const },
    { day: 14, type: "normal" as const },
    { day: 15, type: "selected" as const },
    { day: 16, type: "range" as const },
    { day: 17, type: "selected" as const },
    { day: 18, type: "normal" as const },
    { day: 19, type: "normal" as const },
  ];

  const dayClasses = (type: "normal" | "selected" | "range") => {
    if (type === "selected") return "bg-primary text-white rounded-lg";
    if (type === "range") {
      return isDark ? "bg-primary/20 text-slate-300" : "bg-primary/10 text-slate-700";
    }
    return isDark ? "text-slate-300" : "text-slate-700";
  };

  return (
    <div
      className={cn(
        "rounded-xl border p-4",
        isDark
          ? "border-[#1f2937] bg-[#161b22] text-white"
          : "border-slate-200 bg-white text-slate-900",
      )}
    >
      <div className="mb-3 flex items-center justify-between">
        <div className={cn("rounded-lg p-1.5", isDark ? "text-slate-400" : "text-slate-500")}>
          <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M10 12L6 8L10 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <div className="flex items-center gap-1">
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-sm font-semibold",
              isDark ? "bg-[#1f2937] text-white" : "bg-slate-100 text-slate-900",
            )}
          >
            April
          </span>
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-sm font-semibold",
              isDark ? "bg-[#1f2937] text-white" : "bg-slate-100 text-slate-900",
            )}
          >
            2026
          </span>
        </div>
        <div className={cn("rounded-lg p-1.5", isDark ? "text-slate-400" : "text-slate-500")}>
          <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M6 12L10 8L6 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
      <div className="mb-2 grid grid-cols-7">
        {weekdays.map((d) => (
          <div
            key={d}
            className={cn(
              "flex h-7 items-center justify-center text-xs font-medium",
              isDark ? "text-slate-400" : "text-slate-500",
            )}
          >
            {d}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {sampleDays.map((d) => (
          <div
            key={d.day}
            className={cn(
              "flex h-8 items-center justify-center rounded-lg text-xs font-medium",
              dayClasses(d.type),
            )}
          >
            {d.day}
          </div>
        ))}
      </div>
      <p className={cn("mt-3 text-center text-[10px] font-medium", isDark ? "text-slate-500" : "text-slate-400")}>
        Interactive month/year pills + range selection preview
      </p>
    </div>
  );
}

export default function CalendarDocPage() {
  const [activeMode, setActiveMode] = useState<CalendarMode>("single");
  const [captionLayout, setCaptionLayout] = useState<CalendarCaptionLayout>("buttons");
  const [weekStartsOn, setWeekStartsOn] = useState<CalendarWeekStartsOn>(0);
  const [showOutsideDays, setShowOutsideDays] = useState(true);
  const [disableWeekends, setDisableWeekends] = useState(false);
  const [selected, setSelected] = useState<CalendarSelected | undefined>(undefined);

  return (
    <DocsPageLayout tocItems={TOC_ITEMS}>
      <div className="max-w-4xl">
        <nav className="mb-8 flex items-center gap-2 text-sm font-medium text-slate-500">
          <span className="cursor-pointer transition-colors hover:text-primary">Components</span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="cursor-pointer transition-colors hover:text-primary">Form</span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="text-slate-900 dark:text-white">Calendar</span>
        </nav>

        <div className="mb-12">
          <h1 className="mb-4 text-4xl font-black tracking-tight text-slate-900 dark:text-white md:text-5xl">
            Calendar
          </h1>
          <p className="text-lg leading-relaxed text-slate-600 dark:text-slate-400">
            Zero-dependency visual calendar supporting single, range, and multiple selection modes,
            interactive 1-click Month and Year jump grids, Sunday or Monday week starts, and scoped
            ARIA grid keyboard navigation.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {["Accessible", "Month/Year Jump", "Dark Mode", "Keyboard Nav", "3 Modes"].map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 dark:border-[#1f2937] dark:bg-[#161b22] dark:text-slate-400"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <CliInstallBlock name="calendar" />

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
              <ThemedCalendarPreview theme="light" />
            </div>
            <div>
              <div className="mb-3 flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-indigo-500 shadow-xs shadow-indigo-400" />
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Dark</span>
              </div>
              <ThemedCalendarPreview theme="dark" />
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
                  Mode
                </span>
                <div className="flex gap-1.5">
                  {MODES.map((m) => (
                    <button
                      key={m.mode}
                      type="button"
                      onClick={() => {
                        setActiveMode(m.mode);
                        setSelected(undefined);
                      }}
                      className={cn(
                        "rounded-lg px-3 py-1 text-xs font-semibold transition-all",
                        activeMode === m.mode
                          ? "bg-primary text-white"
                          : "bg-slate-100 text-slate-600 dark:bg-[#1f2937] dark:text-slate-400",
                      )}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Options
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setCaptionLayout((prev) => (prev === "buttons" ? "label" : "buttons"))
                  }
                  className={cn(
                    "rounded-lg px-3 py-1 text-xs font-semibold transition-all",
                    captionLayout === "buttons"
                      ? "bg-primary text-white"
                      : "bg-slate-100 text-slate-600 dark:bg-[#1f2937] dark:text-slate-400",
                  )}
                >
                  Month/Year pills
                </button>
                <button
                  type="button"
                  onClick={() => setWeekStartsOn((prev) => (prev === 0 ? 1 : 0))}
                  className={cn(
                    "rounded-lg px-3 py-1 text-xs font-semibold transition-all",
                    weekStartsOn === 1
                      ? "bg-primary text-white"
                      : "bg-slate-100 text-slate-600 dark:bg-[#1f2937] dark:text-slate-400",
                  )}
                >
                  Monday first
                </button>
                <button
                  type="button"
                  onClick={() => setShowOutsideDays((prev) => !prev)}
                  className={cn(
                    "rounded-lg px-3 py-1 text-xs font-semibold transition-all",
                    showOutsideDays
                      ? "bg-primary text-white"
                      : "bg-slate-100 text-slate-600 dark:bg-[#1f2937] dark:text-slate-400",
                  )}
                >
                  Outside days
                </button>
                <button
                  type="button"
                  onClick={() => setDisableWeekends((prev) => !prev)}
                  className={cn(
                    "rounded-lg px-3 py-1 text-xs font-semibold transition-all",
                    disableWeekends
                      ? "bg-primary text-white"
                      : "bg-slate-100 text-slate-600 dark:bg-[#1f2937] dark:text-slate-400",
                  )}
                >
                  No weekends
                </button>
              </div>
            </div>

            <div className="max-w-sm">
              <Calendar
                mode={activeMode}
                captionLayout={captionLayout}
                weekStartsOn={weekStartsOn}
                selected={selected}
                onSelect={setSelected}
                showOutsideDays={showOutsideDays}
                disabled={
                  disableWeekends
                    ? [(d: Date) => d.getDay() === 0 || d.getDay() === 6]
                    : undefined
                }
                className="w-full"
              />
            </div>

            <div className="text-xs text-slate-500 dark:text-slate-400">
              Selected:{" "}
              {selected === undefined
                ? "None (click the Month or Year pill in the header to jump across decades!)"
                : selected instanceof Date
                  ? selected.toLocaleDateString()
                  : Array.isArray(selected)
                    ? selected.map((d) => d.toLocaleDateString()).join(", ")
                    : `${selected.from.toLocaleDateString()}${selected.to ? ` → ${selected.to.toLocaleDateString()}` : ""}`}
            </div>
          </div>
        </section>

        <section id="snippet" className="mb-16">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-primary/10 text-primary">
              <span className="text-sm font-bold">03</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Code Snippet</h2>
          </div>
          <CodeBlock filename="src/ui/Calendar.tsx" copyText={CODE_SNIPPET}>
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
          <CodeBlock filename="Calendar.tsx" copyText={COPY_PASTE_SNIPPET}>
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
