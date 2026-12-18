"use client";

import { useState } from "react";
import { DocsPageLayout, CliInstallBlock } from "@/features/docs/components";
import { getStorybookComponentUrl } from "@/features/docs/lib/storybook";
import { CodeBlock } from "@/features/cookbook/components/CodeBlock";
import { UI_TEMPLATES } from "@/lib/ui-templates.generated";
import { cn } from "@/shared/utils/cn";
import { Label } from "@/ui/Label";
import { Switch } from "@/ui/Switch";
import type { SwitchSize } from "@/ui/Switch";

const TOC_ITEMS = [
  { label: "Theme Preview", href: "#comparison" },
  { label: "Live Demo", href: "#demo" },
  { label: "Code Snippet", href: "#snippet" },
  { label: "Copy-Paste", href: "#copy-paste" },
  { label: "Props", href: "#props" },
];

const STORYBOOK_HREF = getStorybookComponentUrl("switch");

const SIZES: SwitchSize[] = ["sm", "md", "lg"];

const CODE_SNIPPET = `import { Switch } from "@/ui/Switch";
import { Label } from "@/ui/Label";

// Built-in clickable label + description
<Switch
  checked={enabled}
  onChange={setEnabled}
  label="Enable analytics"
  description="Track usage data for product insights."
/>

// Paired with external <Label htmlFor>
<div className="flex items-center justify-between">
  <Label htmlFor="edge-cache">Edge caching</Label>
  <Switch id="edge-cache" defaultChecked />
</div>`;

const COPY_PASTE_SNIPPET = UI_TEMPLATES.Switch ?? "";

const PROPS_ROWS = [
  { prop: "checked", type: "boolean", default: "—", description: "Controlled on or off state." },
  { prop: "defaultChecked", type: "boolean", default: "false", description: "Initial state when the switch is uncontrolled." },
  { prop: "onChange", type: "(checked: boolean) => void", default: "—", description: "Called whenever the switch toggles." },
  { prop: "disabled", type: "boolean", default: "false", description: "Prevents interaction on both button and label and reduces opacity." },
  { prop: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Changes the track and thumb dimensions." },
  { prop: "label", type: "string", default: "—", description: "Primary clickable <label> rendered next to the control." },
  { prop: "description", type: "string", default: "—", description: "Secondary helper text linked via aria-describedby." },
  { prop: "id", type: "string", default: "auto-generated", description: "ID forwarded to the switch button for external <Label htmlFor> pairing." },
  { prop: "className", type: "string", default: "—", description: "Additional classes applied to the root wrapper." },
];

type ForceTheme = "light" | "dark";

const FORCED_STYLES: Record<
  ForceTheme,
  { shell: string; trackOff: string; label: string; desc: string }
> = {
  light: {
    shell: "border-slate-200 bg-white",
    trackOff: "bg-slate-300",
    label: "text-slate-900",
    desc: "text-slate-500",
  },
  dark: {
    shell: "border-[#1f2937] bg-[#0d1117]",
    trackOff: "bg-slate-700",
    label: "text-white",
    desc: "text-slate-400",
  },
};

const FORCED_TRACK_SIZES: Record<SwitchSize, string> = {
  sm: "h-5 w-9",
  md: "h-6 w-11",
  lg: "h-7 w-14",
};

const FORCED_THUMB: Record<SwitchSize, { off: string; on: string }> = {
  sm: { off: "h-4 w-4 translate-x-0", on: "h-4 w-4 translate-x-4" },
  md: { off: "h-5 w-5 translate-x-0", on: "h-5 w-5 translate-x-5" },
  lg: { off: "h-6 w-6 translate-x-0", on: "h-6 w-6 translate-x-7" },
};

const PREVIEW_ITEMS: Array<{ size: SwitchSize; isOn: boolean }> = [
  { size: "sm", isOn: false },
  { size: "md", isOn: true },
  { size: "lg", isOn: true },
];

function ThemedSwitchPanel({ dark }: { dark: boolean }) {
  const theme: ForceTheme = dark ? "dark" : "light";
  const s = FORCED_STYLES[theme];

  return (
    <div className={cn("space-y-4 rounded-xl border p-6", s.shell)}>
      {PREVIEW_ITEMS.map(({ size, isOn }) => (
        <div key={size} className="inline-flex items-start gap-3">
          <div
            className={cn(
              "relative shrink-0 rounded-full p-0.5",
              FORCED_TRACK_SIZES[size],
              isOn ? "bg-primary" : s.trackOff,
            )}
          >
            <span
              className={cn(
                "block rounded-full bg-white shadow-sm",
                FORCED_THUMB[size][isOn ? "on" : "off"],
              )}
            />
          </div>
          <div className="min-w-0">
            <p className={cn("text-sm font-medium", s.label)}>Notifications {size}</p>
            <p className={cn("mt-0.5 text-xs", s.desc)}>
              Preview of the {size} switch size. ({isOn ? "enabled" : "disabled"})
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function SwitchDocPage() {
  const [enabled, setEnabled] = useState(true);
  const [edgeCache, setEdgeCache] = useState(false);
  const [size, setSize] = useState<SwitchSize>("md");

  return (
    <DocsPageLayout tocItems={TOC_ITEMS}>
      <div className="max-w-4xl">
        <nav className="mb-8 flex items-center gap-2 text-sm font-medium text-slate-500">
          <span className="cursor-pointer transition-colors hover:text-primary">Components</span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="cursor-pointer transition-colors hover:text-primary">Form</span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="text-slate-900 dark:text-white">Switch</span>
        </nav>

        <div className="mb-12">
          <h1 className="mb-4 text-4xl font-black tracking-tight text-slate-900 dark:text-white md:text-5xl">
            Switch
          </h1>
          <p className="text-lg leading-relaxed text-slate-600 dark:text-slate-400">
            Binary toggle control for settings and preferences with clickable internal{" "}
            <code>&lt;label&gt;</code> association, external <code>htmlFor</code> ID forwarding,
            <code>forwardRef</code> support, and descriptive context.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {["Accessible", "Clickable Label", "Dark Mode", "3 Sizes", "forwardRef"].map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 dark:border-[#1f2937] dark:bg-[#161b22] dark:text-slate-400"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <CliInstallBlock name="switch" />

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
              <ThemedSwitchPanel dark={false} />
            </div>
            <div>
              <div className="mb-3 flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-indigo-500 shadow-xs shadow-indigo-400" />
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Dark</span>
              </div>
              <ThemedSwitchPanel dark />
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
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Size
              </span>
              <div className="flex gap-2">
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

            <div className="space-y-4">
              <Switch
                checked={enabled}
                onChange={setEnabled}
                size={size}
                label="Enable analytics (click this label!)"
                description={enabled ? "Analytics is active" : "Analytics is disabled"}
              />

              <div className="flex max-w-sm items-center justify-between rounded-lg border border-slate-100 p-3 dark:border-[#1f2937]">
                <Label htmlFor="demo-edge-cache">External Label (Edge Cache)</Label>
                <Switch
                  id="demo-edge-cache"
                  size={size}
                  checked={edgeCache}
                  onChange={setEdgeCache}
                />
              </div>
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
          <CodeBlock filename="src/ui/Switch.tsx" copyText={CODE_SNIPPET}>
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
          <CodeBlock filename="Switch.tsx" copyText={COPY_PASTE_SNIPPET}>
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
          <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">
            Forwards <code className="font-mono text-primary">ref</code> to{" "}
            <code className="font-mono text-primary">HTMLButtonElement</code> and extends all
            native button attributes.
          </p>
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
