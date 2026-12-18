"use client";

import { useState } from "react";
import { DocsPageLayout, CliInstallBlock } from "@/features/docs/components";
import { getStorybookComponentUrl } from "@/features/docs/lib/storybook";
import { CodeBlock } from "@/features/cookbook/components/CodeBlock";
import { UI_TEMPLATES } from "@/lib/ui-templates.generated";
import { cn } from "@/shared/utils/cn";
import {
  Combobox,
  type ComboboxOption,
  type ComboboxSize,
} from "@/ui/Combobox";

const TOC_ITEMS = [
  { label: "Live Demo", href: "#demo" },
  { label: "Code Snippet", href: "#snippet" },
  { label: "Copy-Paste", href: "#copy-paste" },
  { label: "Props", href: "#props" },
];

const STORYBOOK_HREF = getStorybookComponentUrl("combobox");
const SIZES: ComboboxSize[] = ["sm", "md", "lg"];

const INITIAL_OPTIONS: ComboboxOption[] = [
  {
    label: "Next.js",
    value: "next",
    description: "App Router and full-stack React",
    badge: "Recommended",
  },
  {
    label: "Vite",
    value: "vite",
    description: "Fast dev server for modern frontends",
    badge: "Fast",
  },
  {
    label: "Remix",
    value: "remix",
    description: "Nested routing with progressive enhancement",
  },
  {
    label: "Astro",
    value: "astro",
    description: "Content-focused islands architecture",
  },
];

const CODE_SNIPPET = `import { Combobox } from "@/ui/Combobox";

// Searchable + Clearable
<Combobox
  options={frameworks}
  value={framework}
  onValueChange={setFramework}
  label="Framework"
  description="Search and select a frontend stack."
/>

// Creatable on-the-fly option
<Combobox
  options={tags}
  value={selectedTag}
  onValueChange={setSelectedTag}
  allowCreate
  onCreateOption={(newTag) =>
    setTags((prev) => [...prev, { label: newTag, value: newTag }])
  }
  label="Project Tag"
/>`;

const COPY_PASTE_SNIPPET = UI_TEMPLATES.Combobox ?? "";

const PROPS_ROWS = [
  { prop: "options", type: "ComboboxOption[]", default: "—", description: "Available options ({ label, value, description?, icon?, badge?, disabled? })." },
  { prop: "value", type: "string", default: "—", description: "Controlled selected option value." },
  { prop: "defaultValue", type: "string", default: "—", description: "Initial selected option value when uncontrolled." },
  { prop: "onValueChange", type: "(value: string) => void", default: "—", description: "Called when users pick an option, create one, or clear the field." },
  { prop: "allowCreate", type: "boolean", default: "false", description: "Displays a '+ Create' action row when the typed query has no exact match." },
  { prop: "onCreateOption", type: "(inputValue: string) => void", default: "—", description: "Called when the user commits a newly created option via click or Enter." },
  { prop: "createLabel", type: "(inputValue: string) => string", default: 'Create "..."', description: "Custom label formatter for the creatable action row." },
  { prop: "clearable", type: "boolean", default: "true", description: "Renders an inline clear button when a value is selected." },
  { prop: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Controls input height, padding, and option density." },
  { prop: "leadingIcon", type: "ReactNode", default: "—", description: "Optional prefix icon inside the search input." },
  { prop: "bottomSheet", type: "boolean", default: "true", description: "Opens a searchable BottomSheet on mobile viewports (< 640px) when true, or keeps an inline listbox when false." },
  { prop: "mobileTitle", type: "string", default: "label ?? placeholder", description: "Header title displayed inside the mobile BottomSheet." },
  { prop: "label", type: "string", default: "—", description: "Optional field label shown above the input." },
  { prop: "description", type: "string", default: "—", description: "Helper text displayed below the combobox when there is no error." },
  { prop: "error", type: "string", default: "—", description: "Validation error message that replaces description and applies error ring styling." },
  { prop: "disabled", type: "boolean", default: "false", description: "Disables typing, clearing, and opening the results listbox." },
  { prop: "placeholder", type: "string", default: '"Search..."', description: "Input placeholder text before search begins." },
  { prop: "emptyText", type: "string", default: '"No results"', description: "Fallback message when filtering returns no matches and allowCreate is false." },
  { prop: "name", type: "string", default: "—", description: "Renders a hidden input with the committed value for native form submission." },
  { prop: "className", type: "string", default: "—", description: "Additional classes applied to the root wrapper." },
];

export default function ComboboxDocPage() {
  const [options, setOptions] = useState<ComboboxOption[]>(INITIAL_OPTIONS);
  const [framework, setFramework] = useState("next");
  const [size, setSize] = useState<ComboboxSize>("md");
  const [allowCreate, setAllowCreate] = useState(true);
  const [bottomSheet, setBottomSheet] = useState(true);

  return (
    <DocsPageLayout tocItems={TOC_ITEMS}>
      <div className="max-w-4xl">
        <nav className="mb-8 flex items-center gap-2 text-sm font-medium text-slate-500">
          <span className="cursor-pointer transition-colors hover:text-primary">Components</span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="cursor-pointer transition-colors hover:text-primary">Form</span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="text-slate-900 dark:text-white">Combobox</span>
        </nav>

        <div className="mb-12">
          <h1 className="mb-4 text-4xl font-black tracking-tight text-slate-900 dark:text-white md:text-5xl">
            Combobox
          </h1>
          <p className="text-lg leading-relaxed text-slate-600 dark:text-slate-400">
            Searchable selection input that combines instant type-to-filter navigation with rich
            option descriptions, badges, inline clearing, and on-the-fly creatable entries.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {["Accessible", "Creatable", "Inline Clear", "3 Sizes", "Keyboard Nav"].map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 dark:border-[#1f2937] dark:bg-[#161b22] dark:text-slate-400"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <CliInstallBlock name="combobox" />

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

          <div className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 dark:border-[#1f2937] dark:bg-[#161b22]">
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
                onClick={() => setAllowCreate((prev) => !prev)}
                className={cn(
                  "rounded-lg px-3 py-1 text-xs font-semibold transition-all",
                  allowCreate
                    ? "bg-primary text-white"
                    : "bg-slate-100 text-slate-600 dark:bg-[#1f2937] dark:text-slate-400",
                )}
              >
                Creatable options
              </button>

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
              <Combobox
                options={options}
                value={framework}
                onValueChange={setFramework}
                size={size}
                allowCreate={allowCreate}
                bottomSheet={bottomSheet}
                onCreateOption={(created) => {
                  setOptions((prev) => [
                    ...prev,
                    { label: created, value: created, badge: "Custom" },
                  ]);
                }}
                label="Framework"
                description="Type a new stack name to test on-the-fly creation."
              />

              <Combobox
                options={INITIAL_OPTIONS}
                size={size}
                bottomSheet={bottomSheet}
                label="Validation Error"
                placeholder="Select runtime..."
                error="Please select a supported runtime."
              />
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              Selected value:{" "}
              <code className="font-mono text-primary">{framework || "(cleared)"}</code>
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
          <CodeBlock filename="src/ui/Combobox.tsx" copyText={CODE_SNIPPET}>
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
          <CodeBlock filename="Combobox.tsx" copyText={COPY_PASTE_SNIPPET}>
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
