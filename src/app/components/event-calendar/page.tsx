"use client";

import { useMemo, useState } from "react";
import { DocsPageLayout, CliInstallBlock } from "@/features/docs/components";
import { getStorybookComponentUrl } from "@/features/docs/lib/storybook";
import { CodeBlock } from "@/features/cookbook/components/CodeBlock";
import { UI_TEMPLATES } from "@/lib/ui-templates.generated";
import { cn } from "@/shared/utils/cn";
import {
  EventCalendar,
  type CalendarEvent,
  type EventCalendarSize,
  type EventCalendarWeekStartsOn,
} from "@/ui/EventCalendar";

const TOC_ITEMS = [
  { label: "Theme Preview", href: "#comparison" },
  { label: "Live Demo", href: "#demo" },
  { label: "Code Snippet", href: "#snippet" },
  { label: "Copy-Paste", href: "#copy-paste" },
  { label: "Props", href: "#props" },
];

const STORYBOOK_HREF = getStorybookComponentUrl("eventcalendar");
const SIZES: EventCalendarSize[] = ["sm", "md", "lg"];

const CODE_SNIPPET = `import { EventCalendar, type CalendarEvent } from "@/ui/EventCalendar";

const events: CalendarEvent[] = [
  { id: "1", date: "2026-04-08", title: "Release v1.4", color: "success", time: "10:00", badge: "Ship" },
  { id: "2", date: "2026-04-12", title: "Design Sync", color: "primary", time: "14:30" },
  { id: "3", date: "2026-04-12", title: "A11y Audit", color: "warning", time: "16:00" },
];

<EventCalendar
  events={events}
  weekStartsOn={1}
  maxEventsPerDay={3}
  onEventClick={(event) => console.warn("Clicked", event.title)}
  onDayClick={(date) => console.warn("Selected day", date)}
/>`;

const COPY_PASTE_SNIPPET = UI_TEMPLATES.EventCalendar ?? "";

const PROPS_ROWS = [
  { prop: "events", type: "CalendarEvent[]", default: "—", description: "Array of events ({ id, date, title, color?, time?, badge? }) plotted onto the month grid." },
  { prop: "month", type: "Date", default: "—", description: "Controlled visible month. Pair with onMonthChange." },
  { prop: "defaultMonth", type: "Date", default: "Today", description: "Initial month displayed for uncontrolled usage." },
  { prop: "onMonthChange", type: "(month: Date) => void", default: "—", description: "Callback fired when Prev, Next, or Today updates the active month." },
  { prop: "onEventClick", type: "(event: CalendarEvent) => void", default: "—", description: "Callback fired when an event pill is clicked." },
  { prop: "onDayClick", type: "(date: Date) => void", default: "—", description: "Callback fired when a day cell or day number is clicked." },
  { prop: "renderEvent", type: "(event: CalendarEvent) => ReactNode", default: "—", description: "Optional custom event pill renderer." },
  { prop: "weekStartsOn", type: "0 | 1", default: "0", description: "First weekday column: 0 for Sunday, 1 for Monday." },
  { prop: "maxEventsPerDay", type: "number", default: "3", description: "Maximum visible pills per day cell before collapsing into a +N more popover." },
  { prop: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Controls cell height, padding, and typography scale." },
  { prop: "highlightToday", type: "boolean", default: "true", description: "Highlights today's cell and day badge." },
  { prop: "className", type: "string", default: "—", description: "Additional classes merged into the calendar card container." },
];

function ThemedEventCalendarPreview({ dark }: { dark: boolean }) {
  return (
    <div
      className={cn(
        "rounded-xl border p-4",
        dark
          ? "border-[#1f2937] bg-[#161b22] text-white"
          : "border-slate-200 bg-white text-slate-900",
      )}
    >
      <div className="mb-3 flex items-center justify-between border-b pb-2.5 border-slate-200/80 dark:border-[#1f2937]">
        <span className="text-sm font-bold">April 2026</span>
        <span
          className={cn(
            "rounded-full border px-2 py-0.5 text-[10px] font-semibold",
            dark
              ? "border-[#1f2937] bg-[#0d1117] text-slate-300"
              : "border-slate-200 bg-slate-50 text-slate-600",
          )}
        >
          3 events
        </span>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <div
          className={cn(
            "min-h-24 rounded-lg border p-2",
            dark ? "border-[#1f2937] bg-[#0d1117]" : "border-slate-200 bg-white",
          )}
        >
          <span className="text-[11px] font-semibold opacity-75">11</span>
          <div className="mt-1.5 rounded border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-medium text-emerald-500">
            Ship v1.4
          </div>
        </div>
        <div className="min-h-24 rounded-lg border border-primary/60 bg-primary/10 p-2">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-white">
            12
          </span>
          <div className="mt-1.5 space-y-1">
            <div className="rounded border border-primary/30 bg-primary/15 px-1.5 py-0.5 text-[10px] font-medium text-primary">
              Design Sync
            </div>
            <div className="text-[10px] font-semibold text-primary">+2 more</div>
          </div>
        </div>
        <div
          className={cn(
            "min-h-24 rounded-lg border p-2",
            dark ? "border-[#1f2937] bg-[#0d1117]" : "border-slate-200 bg-white",
          )}
        >
          <span className="text-[11px] font-semibold opacity-75">13</span>
          <div className="mt-1.5 rounded border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-medium text-amber-500">
            QA Audit
          </div>
        </div>
      </div>
    </div>
  );
}

export default function EventCalendarDocPage() {
  const [size, setSize] = useState<EventCalendarSize>("md");
  const [weekStartsOn, setWeekStartsOn] = useState<EventCalendarWeekStartsOn>(1);
  const [selectedNotice, setSelectedNotice] = useState<string>(
    "Click any event pill or day cell to inspect interaction.",
  );

  const demoEvents = useMemo<CalendarEvent[]>(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth();
    return [
      { id: "1", date: new Date(y, m, 4), title: "Roadmap Kickoff", color: "primary", time: "09:30" },
      { id: "2", date: new Date(y, m, 10), title: "UI Kit Release", color: "success", time: "14:00", badge: "Ship" },
      { id: "3", date: new Date(y, m, 14), title: "Design Critique", color: "info", time: "11:00" },
      { id: "4", date: new Date(y, m, 14), title: "A11y Audit", color: "warning", time: "13:30" },
      { id: "5", date: new Date(y, m, 14), title: "Token Sync", color: "neutral", time: "16:00" },
      { id: "6", date: new Date(y, m, 14), title: "Incident Drill", color: "error", time: "17:30" },
      { id: "7", date: new Date(y, m, 22), title: "Cookbook Review", color: "primary", time: "15:00" },
    ];
  }, []);

  return (
    <DocsPageLayout tocItems={TOC_ITEMS}>
      <div className="max-w-4xl">
        <nav className="mb-8 flex items-center gap-2 text-sm font-medium text-slate-500">
          <span className="cursor-pointer transition-colors hover:text-primary">Components</span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="cursor-pointer transition-colors hover:text-primary">Data Display</span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="text-slate-900 dark:text-white">EventCalendar</span>
        </nav>

        <div className="mb-12">
          <h1 className="mb-4 text-4xl font-black tracking-tight text-slate-900 dark:text-white md:text-5xl">
            EventCalendar
          </h1>
          <p className="text-lg leading-relaxed text-slate-600 dark:text-slate-400">
            Monthly agenda and schedule calendar grid with color-coded event pills, overflow
            popovers, month navigation, and day or event selection callbacks.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {["Accessible", "Dark Mode", "3 Sizes", "Overflow Popover", "Keyboard Nav"].map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 dark:border-[#1f2937] dark:bg-[#161b22] dark:text-slate-400"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <CliInstallBlock name="event-calendar" />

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
              <ThemedEventCalendarPreview dark={false} />
            </div>
            <div>
              <div className="mb-3 flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-indigo-500 shadow-xs shadow-indigo-400" />
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Dark</span>
              </div>
              <ThemedEventCalendarPreview dark />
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

          <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-xs dark:border-[#1f2937] dark:bg-[#161b22]">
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

              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Week Start
                </span>
                <div className="flex gap-1.5">
                  {([0, 1] as const).map((start) => (
                    <button
                      key={start}
                      type="button"
                      onClick={() => setWeekStartsOn(start)}
                      className={cn(
                        "rounded-lg px-3 py-1 text-xs font-semibold transition-all",
                        weekStartsOn === start
                          ? "bg-primary text-white"
                          : "bg-slate-100 text-slate-600 dark:bg-[#1f2937] dark:text-slate-400",
                      )}
                    >
                      {start === 0 ? "Sun" : "Mon"}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <EventCalendar
              events={demoEvents}
              size={size}
              weekStartsOn={weekStartsOn}
              maxEventsPerDay={2}
              onEventClick={(event) =>
                setSelectedNotice(`Event clicked: ${event.title}`)
              }
              onDayClick={(date) =>
                setSelectedNotice(`Day clicked: ${date.toDateString()}`)
              }
            />

            <p className="text-xs text-slate-500 dark:text-slate-400">
              {selectedNotice}
            </p>
          </div>
        </section>

        <section id="snippet" className="mb-16">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-primary/10 text-primary">
              <span className="text-sm font-bold">03</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Code Snippet</h2>
          </div>
          <CodeBlock filename="src/ui/EventCalendar.tsx" copyText={CODE_SNIPPET}>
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
          <CodeBlock filename="EventCalendar.tsx" copyText={COPY_PASTE_SNIPPET}>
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
