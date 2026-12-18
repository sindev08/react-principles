"use client";

import { useState } from "react";
import { DocsPageLayout, CliInstallBlock } from "@/features/docs/components";
import { getStorybookComponentUrl } from "@/features/docs/lib/storybook";
import { CodeBlock } from "@/features/cookbook/components/CodeBlock";
import { UI_TEMPLATES } from "@/lib/ui-templates.generated";
import { cn } from "@/shared/utils/cn";
import {
  TimePicker,
  type TimePickerFormat,
  type TimePickerSize,
} from "@/ui/TimePicker";

const TOC_ITEMS = [
  { label: "Live Demo", href: "#demo" },
  { label: "Code Snippet", href: "#snippet" },
  { label: "Copy-Paste", href: "#copy-paste" },
  { label: "Props", href: "#props" },
];

const STORYBOOK_HREF = getStorybookComponentUrl("time-picker");
const SIZES: TimePickerSize[] = ["sm", "md", "lg"];
const FORMATS: TimePickerFormat[] = ["24h", "12h"];

const CODE_SNIPPET = `import { TimePicker } from "@/ui/TimePicker";

// 24-hour typeable + popover picker
<TimePicker
  label="Deployment time"
  description="Type HH:mm directly or pick from quick presets."
  value={time}
  onChange={setTime}
/>

// 12-hour format with custom hour & minute steps
<TimePicker
  label="Meeting start"
  format="12h"
  hourStep={1}
  minuteStep={15}
  presets={["09:00", "13:30", "16:00"]}
  onChange={setMeetingTime}
/>

// Minimal digital dial without presets
<TimePicker
  label="Start time"
  presets={[]}
  defaultValue="14:25"
/>`;

const COPY_PASTE_SNIPPET = UI_TEMPLATES.TimePicker ?? "";

const PROPS_ROWS = [
  { prop: "label", type: "string", default: "—", description: "Optional label rendered above the time input." },
  { prop: "description", type: "string", default: "—", description: "Helper text shown below the field when no error is present." },
  { prop: "error", type: "string", default: "—", description: "Validation error message that applies error border styling." },
  { prop: "value", type: "string", default: "—", description: "Controlled canonical 24-hour time string (HH:mm)." },
  { prop: "defaultValue", type: "string", default: "—", description: "Initial HH:mm value for uncontrolled usage." },
  { prop: "onChange", type: "(value: string) => void", default: "—", description: "Callback fired with canonical HH:mm (or empty string when cleared)." },
  { prop: "format", type: '"24h" | "12h"', default: '"24h"', description: "Display format; 12h adds an AM/PM toggle while keeping canonical HH:mm values." },
  { prop: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Controls trigger height, padding, and font size." },
  { prop: "hourStep", type: "number", default: "1", description: "Hour interval step used by the dial ▲/▼ steppers, wheel, touch swipe, and ArrowUp/ArrowDown keys (1–12)." },
  { prop: "minuteStep", type: "number", default: "1", description: "Minute interval step used by the dial ▲/▼ steppers, wheel, touch swipe, and ArrowUp/ArrowDown keys (1–30)." },
  { prop: "presets", type: "string[]", default: '["08:00", ...]', description: "Compact quick preset pills shown below the digital dial. Pass [] to hide." },
  { prop: "clearable", type: "boolean", default: "true", description: "Shows inline and footer clear actions when a value is selected." },
  { prop: "placeholder", type: "string", default: '"Select time"', description: "Placeholder shown when empty." },
];

export default function TimePickerDocPage() {
  const [time, setTime] = useState("09:30");
  const [size, setSize] = useState<TimePickerSize>("md");
  const [format, setFormat] = useState<TimePickerFormat>("24h");
  const [minuteStep, setMinuteStep] = useState<number>(1);

  return (
    <DocsPageLayout tocItems={TOC_ITEMS}>
      <div className="max-w-4xl">
        <nav className="mb-8 flex items-center gap-2 text-sm font-medium text-slate-500">
          <span className="cursor-pointer transition-colors hover:text-primary">Components</span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="cursor-pointer transition-colors hover:text-primary">Form</span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="text-slate-900 dark:text-white">Time Picker</span>
        </nav>

        <div className="mb-12">
          <h1 className="mb-4 text-4xl font-black tracking-tight text-slate-900 dark:text-white md:text-5xl">
            Time Picker
          </h1>
          <p className="text-lg leading-relaxed text-slate-600 dark:text-slate-400">
            An adaptive time input that lets desktop users type <code>HH:mm</code> directly with
            automatic formatting and clamping or dial in hours and minutes via an interactive digital
            dial popover, while switching to a keyboard-free BottomSheet trigger on mobile screens.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {["Digital Dial", "24h & 12h", "Typeable Desktop", "Mobile BottomSheet", "Quick Presets", "Dark Mode"].map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 dark:border-[#1f2937] dark:bg-[#161b22] dark:text-slate-400"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <CliInstallBlock name="time-picker" />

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
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Format
                </span>
                <div className="flex gap-1.5">
                  {FORMATS.map((entry) => (
                    <button
                      key={entry}
                      type="button"
                      onClick={() => setFormat(entry)}
                      className={cn(
                        "rounded-lg px-3 py-1 text-xs font-semibold transition-all",
                        format === entry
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
                  Step
                </span>
                <div className="flex gap-1.5">
                  {[1, 5, 15].map((step) => (
                    <button
                      key={step}
                      type="button"
                      onClick={() => setMinuteStep(step)}
                      className={cn(
                        "rounded-lg px-3 py-1 text-xs font-semibold transition-all",
                        minuteStep === step
                          ? "bg-primary text-white"
                          : "bg-slate-100 text-slate-600 dark:bg-[#1f2937] dark:text-slate-400",
                      )}
                    >
                      {step}m
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <TimePicker
                label="Deployment schedule"
                description="Type digits like 1430 or pick from the popover."
                value={time}
                onChange={setTime}
                size={size}
                format={format}
                minuteStep={minuteStep}
              />

              <TimePicker
                label="Cutoff window"
                placeholder="Choose cutoff"
                error="Please select a cutoff time before 18:00."
                size={size}
                format={format}
              />
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <TimePicker
                label="Custom presets"
                description="Quick presets tailored for standup slots."
                defaultValue="10:00"
                presets={["09:00", "09:30", "10:00", "14:00"]}
                size={size}
                format={format}
              />

              <TimePicker
                label="Minimal (No Presets)"
                description="Pure digital dial without preset pills (presets={[]})."
                defaultValue="14:25"
                presets={[]}
                size={size}
                format={format}
                minuteStep={minuteStep}
              />
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <TimePicker
                label="Disabled state"
                defaultValue="12:00"
                disabled
                size={size}
                format={format}
              />
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              Canonical 24h value: <code className="font-mono text-primary">{time || "(empty)"}</code>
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
          <CodeBlock filename="src/ui/TimePicker.tsx" copyText={CODE_SNIPPET}>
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
          <CodeBlock filename="TimePicker.tsx" copyText={COPY_PASTE_SNIPPET}>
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
