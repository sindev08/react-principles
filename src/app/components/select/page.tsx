"use client";

import { useState } from "react";
import { DocsPageLayout, CliInstallBlock } from "@/features/docs/components";
import { getStorybookComponentUrl } from "@/features/docs/lib/storybook";
import { CodeBlock } from "@/features/cookbook/components/CodeBlock";
import { UI_TEMPLATES } from "@/lib/ui-templates.generated";
import { cn } from "@/shared/utils/cn";
import {
  Select,
  type SelectOption,
  type SelectSize,
  type SelectVariant,
} from "@/ui/Select";

const TOC_ITEMS = [
  { label: "Theme Preview", href: "#comparison" },
  { label: "Live Demo", href: "#demo" },
  { label: "Code Snippet", href: "#snippet" },
  { label: "Copy-Paste", href: "#copy-paste" },
  { label: "Props", href: "#props" },
];

const STORYBOOK_HREF = getStorybookComponentUrl("select");

const SIZES: SelectSize[] = ["sm", "md", "lg"];
const VARIANTS: SelectVariant[] = ["default", "pill", "ghost"];

const RICH_OPTIONS: SelectOption[] = [
  {
    label: "Next.js App Router",
    value: "next",
    description: "Server Components, streaming, and edge routing",
    badge: "Recommended",
    icon: (
      <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5" />
        <path d="M5.5 10.5V5.5L10.5 11.5M10.5 5.5V8.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    label: "Vite + React",
    value: "vite",
    description: "Instant HMR SPA with client-side routing",
    badge: "Fast",
    icon: (
      <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M8.5 2L4 9H8L7.5 14L12 7H8L8.5 2Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    label: "Remix",
    value: "remix",
    description: "Nested routes and progressive web forms",
    icon: (
      <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <rect x="3" y="3" width="10" height="10" rx="2.5" stroke="currentColor" strokeWidth="1.5" />
        <path d="M6 8H10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    label: "Legacy CRA",
    value: "cra",
    description: "Deprecated toolchain",
    badge: "Sunset",
    disabled: true,
  },
];

const CODE_SNIPPET = `import { Select } from "@/ui/Select";

<Select
  label="Framework"
  value={framework}
  onValueChange={setFramework}
  options={[
    {
      label: "Next.js App Router",
      value: "next",
      description: "Server Components and streaming",
      badge: "Recommended",
    },
    {
      label: "Vite + React",
      value: "vite",
      description: "Instant HMR SPA starter",
      badge: "Fast",
    },
  ]}
  variant="default"
  size="md"
/>`;

const COPY_PASTE_SNIPPET = UI_TEMPLATES.Select ?? "";

const PROPS_ROWS = [
  { prop: "label", type: "string", default: "—", description: "Field label rendered above the combobox trigger." },
  { prop: "description", type: "string", default: "—", description: "Helper text shown below the select when no error is present." },
  { prop: "error", type: "string", default: "—", description: "Error text that replaces description and applies error ring styling." },
  { prop: "options", type: "SelectOption[]", default: "—", description: "Rich option descriptors ({ label, value, description?, icon?, badge?, disabled? })." },
  { prop: "value", type: "string", default: "—", description: "Controlled selected option value." },
  { prop: "defaultValue", type: "string", default: "—", description: "Initial selected value for uncontrolled usage." },
  { prop: "onValueChange", type: "(value: string) => void", default: "—", description: "Primary callback fired with the newly selected value string." },
  { prop: "onChange", type: "(event: SelectChangeEvent) => void", default: "—", description: "Backward-compatible synthetic change callback exposing target.value and currentTarget.value." },
  { prop: "variant", type: '"default" | "pill" | "ghost"', default: '"default"', description: "Visual style of the combobox trigger." },
  { prop: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Controls trigger height, padding, and typography." },
  { prop: "leadingIcon", type: "ReactNode", default: "—", description: "Persistent prefix icon rendered at the start of the trigger." },
  { prop: "placeholder", type: "string", default: '"Select an option"', description: "Placeholder text displayed when no option matches the current value." },
  { prop: "bottomSheet", type: "boolean", default: "true", description: "Uses a BottomSheet on mobile viewports (< 640px) when true, or keeps a floating popover when false." },
  { prop: "mobileTitle", type: "string", default: "label ?? placeholder", description: "Header title displayed inside the mobile BottomSheet." },
  { prop: "className", type: "string", default: "—", description: "Additional classes merged into the root wrapper." },
];

type ForceTheme = "light" | "dark";

const FORCED_STYLES: Record<
  ForceTheme,
  { shell: string; label: string; trigger: string; listbox: string; activeRow: string; idleRow: string }
> = {
  light: {
    shell: "border-slate-200 bg-white text-slate-900",
    label: "text-slate-700",
    trigger: "border-primary ring-2 ring-primary/20 bg-white text-slate-900",
    listbox: "border-slate-200 bg-white",
    activeRow: "bg-primary/10 text-primary font-medium",
    idleRow: "text-slate-700",
  },
  dark: {
    shell: "border-[#1f2937] bg-[#0d1117] text-white",
    label: "text-slate-300",
    trigger: "border-primary ring-2 ring-primary/20 bg-[#0d1117] text-white",
    listbox: "border-[#1f2937] bg-[#161b22]",
    activeRow: "bg-primary/20 text-primary font-medium",
    idleRow: "text-slate-200",
  },
};

function ThemedSelectPanel({ dark }: { dark: boolean }) {
  const theme: ForceTheme = dark ? "dark" : "light";
  const s = FORCED_STYLES[theme];

  return (
    <div className={cn("space-y-3 rounded-xl border p-5", s.shell)}>
      <div className="flex flex-col gap-1.5">
        <span className={cn("text-sm font-medium", s.label)}>Framework</span>
        <div
          className={cn(
            "flex h-10 items-center justify-between rounded-lg border px-3.5 text-sm",
            s.trigger,
          )}
        >
          <span className="flex items-center gap-2">
            <span className="font-medium">Next.js App Router</span>
            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
              Recommended
            </span>
          </span>
          <svg className="h-4 w-4 rotate-180 text-primary" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>

      <div className={cn("space-y-1 rounded-xl border p-1.5 shadow-md", s.listbox)}>
        <div className={cn("flex items-center justify-between rounded-lg px-3 py-2 text-sm", s.activeRow)}>
          <div>
            <div className="flex items-center gap-2">
              <span>Next.js App Router</span>
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
                Recommended
              </span>
            </div>
            <p className="mt-0.5 text-xs font-normal text-slate-500 dark:text-slate-400">
              Server Components and edge routing
            </p>
          </div>
          <svg className="h-4 w-4 shrink-0 text-primary" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M3.5 8.5L6.5 11.5L12.5 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        <div className={cn("flex items-center justify-between rounded-lg px-3 py-2 text-sm", s.idleRow)}>
          <div>
            <span>Vite + React</span>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Instant HMR SPA starter
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SelectDocPage() {
  const [framework, setFramework] = useState("next");
  const [size, setSize] = useState<SelectSize>("md");
  const [variant, setVariant] = useState<SelectVariant>("default");
  const [bottomSheet, setBottomSheet] = useState(true);

  return (
    <DocsPageLayout tocItems={TOC_ITEMS}>
      <div className="max-w-4xl">
        <nav className="mb-8 flex items-center gap-2 text-sm font-medium text-slate-500">
          <span className="cursor-pointer transition-colors hover:text-primary">Components</span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="cursor-pointer transition-colors hover:text-primary">Form</span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="text-slate-900 dark:text-white">Select</span>
        </nav>

        <div className="mb-12">
          <h1 className="mb-4 text-4xl font-black tracking-tight text-slate-900 dark:text-white md:text-5xl">
            Select
          </h1>
          <p className="text-lg leading-relaxed text-slate-600 dark:text-slate-400">
            Accessible custom listbox select supporting rich option icons, badges, descriptions,
            full keyboard navigation, and automatic mobile BottomSheet adaptation. Need a raw
            platform <code>&lt;select&gt;</code>? Use <code>NativeSelect</code>.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {["Custom Listbox", "Rich Options", "Mobile BottomSheet", "3 Variants", "Keyboard Nav"].map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 dark:border-[#1f2937] dark:bg-[#161b22] dark:text-slate-400"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <CliInstallBlock name="select" />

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
              <ThemedSelectPanel dark={false} />
            </div>
            <div>
              <div className="mb-3 flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-indigo-500 shadow-xs shadow-indigo-400" />
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Dark</span>
              </div>
              <ThemedSelectPanel dark />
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

          <div className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 dark:border-[#1f2937] dark:bg-[#161b22]">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Variant
                </span>
                <div className="flex gap-1.5">
                  {VARIANTS.map((entry) => (
                    <button
                      key={entry}
                      type="button"
                      onClick={() => setVariant(entry)}
                      className={cn(
                        "rounded-lg px-3 py-1 text-xs font-semibold transition-all",
                        variant === entry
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

              <button
                type="button"
                onClick={() => setBottomSheet((prev) => !prev)}
                className={cn(
                  "rounded-lg px-3 py-1 text-xs font-semibold transition-all",
                  bottomSheet
                    ? "bg-primary text-white"
                    : "bg-slate-100 text-slate-600 dark:bg-[#1f2937] dark:text-slate-400",
                )}
              >
                Mobile BottomSheet: {bottomSheet ? "On" : "Off"}
              </button>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <Select
                label="Starter Architecture"
                description="Use ArrowUp/ArrowDown, Home, End, and Enter to navigate."
                value={framework}
                onValueChange={setFramework}
                options={RICH_OPTIONS}
                variant={variant}
                size={size}
                bottomSheet={bottomSheet}
              />

              <Select
                label="Validation Error"
                placeholder="Choose deployment region"
                error="Region selection is required before deploying."
                options={[
                  { label: "US East (N. Virginia)", value: "iad1", badge: "Low latency" },
                  { label: "Asia Pacific (Singapore)", value: "sin1" },
                ]}
                variant={variant}
                size={size}
                bottomSheet={bottomSheet}
              />
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              Selected value: <code className="font-mono text-primary">{framework}</code>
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
          <CodeBlock filename="src/ui/Select.tsx" copyText={CODE_SNIPPET}>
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
          <CodeBlock filename="Select.tsx" copyText={COPY_PASTE_SNIPPET}>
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
