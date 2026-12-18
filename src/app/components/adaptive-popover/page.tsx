"use client";

import { useRef, useState } from "react";
import { DocsPageLayout, CliInstallBlock } from "@/features/docs/components";
import { getStorybookComponentUrl } from "@/features/docs/lib/storybook";
import { CodeBlock } from "@/features/cookbook/components/CodeBlock";
import { UI_TEMPLATES } from "@/lib/ui-templates.generated";
import { cn } from "@/shared/utils/cn";
import {
  AdaptivePopover,
  type AdaptivePopoverAlign,
} from "@/ui/AdaptivePopover";
import { Button } from "@/ui/Button";

const TOC_ITEMS = [
  { label: "Live Demo", href: "#demo" },
  { label: "Code Snippet", href: "#snippet" },
  { label: "Copy-Paste", href: "#copy-paste" },
  { label: "Props", href: "#props" },
];

const STORYBOOK_HREF = getStorybookComponentUrl("adaptive-popover");
const ALIGNS: AdaptivePopoverAlign[] = ["start", "center", "end"];

const CODE_SNIPPET = `import { useRef, useState } from "react";
import { AdaptivePopover } from "@/ui/AdaptivePopover";
import { Button } from "@/ui/Button";

const triggerRef = useRef<HTMLDivElement>(null);
const [open, setOpen] = useState(false);

<div ref={triggerRef} className="inline-block">
  <Button variant="outline" onClick={() => setOpen((v) => !v)}>
    Open Picker
  </Button>
</div>

<AdaptivePopover
  triggerRef={triggerRef}
  open={open}
  onOpenChange={setOpen}
  align="start"
  mobileTitle="Quick Filter"
>
  <p className="text-sm">Floating on desktop, BottomSheet on mobile.</p>
</AdaptivePopover>`;

const COPY_PASTE_SNIPPET = UI_TEMPLATES.AdaptivePopover ?? "";

const PROPS_ROWS = [
  { prop: "triggerRef", type: "RefObject<HTMLElement | null>", default: "—", description: "Reference to the trigger element used to compute desktop coordinates and outside clicks." },
  { prop: "open", type: "boolean", default: "—", description: "Controlled open state." },
  { prop: "onOpenChange", type: "(open: boolean) => void", default: "—", description: "Called when the overlay requests to open or close." },
  { prop: "align", type: '"start" | "center" | "end"', default: '"start"', description: "Horizontal alignment relative to the trigger on desktop viewports." },
  { prop: "matchTriggerWidth", type: "boolean", default: "false", description: "Locks the desktop floating panel width to the trigger element width." },
  { prop: "widthClassName", type: "string", default: '"w-80"', description: "Tailwind width class applied when matchTriggerWidth is false." },
  { prop: "sideOffset", type: "number", default: "8", description: "Pixel gap between the trigger and floating panel." },
  { prop: "mobileTitle", type: "ReactNode", default: "—", description: "Header title passed to BottomSheet on mobile viewports (< 640px)." },
  { prop: "mobileDescription", type: "ReactNode", default: "—", description: "Optional subtitle passed to BottomSheet on mobile viewports." },
  { prop: "className", type: "string", default: "—", description: "Additional classes merged into the desktop floating container." },
];

export default function AdaptivePopoverDocPage() {
  const [open, setOpen] = useState(false);
  const [align, setAlign] = useState<AdaptivePopoverAlign>("start");
  const [matchTriggerWidth, setMatchTriggerWidth] = useState(false);
  const triggerRef = useRef<HTMLDivElement>(null);

  return (
    <DocsPageLayout tocItems={TOC_ITEMS}>
      <div className="max-w-4xl">
        <nav className="mb-8 flex items-center gap-2 text-sm font-medium text-slate-500">
          <span className="cursor-pointer transition-colors hover:text-primary">Components</span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="cursor-pointer transition-colors hover:text-primary">Overlays</span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="text-slate-900 dark:text-white">Adaptive Popover</span>
        </nav>

        <div className="mb-12">
          <h1 className="mb-4 text-4xl font-black tracking-tight text-slate-900 dark:text-white md:text-5xl">
            Adaptive Popover
          </h1>
          <p className="text-lg leading-relaxed text-slate-600 dark:text-slate-400">
            Responsive overlay primitive powering Select, DatePicker, and TimePicker. Renders a
            portaled, auto-flipping floating panel on desktop viewports (640px+) and automatically
            switches to a touch-friendly BottomSheet on mobile devices.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {["Responsive", "Portaled", "Auto-Flip", "SSR Safe", "Dark Mode"].map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 dark:border-[#1f2937] dark:bg-[#161b22] dark:text-slate-400"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <CliInstallBlock name="adaptive-popover" />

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
                  Align
                </span>
                <div className="flex gap-1.5">
                  {ALIGNS.map((entry) => (
                    <button
                      key={entry}
                      type="button"
                      onClick={() => setAlign(entry)}
                      className={cn(
                        "rounded-lg px-3 py-1 text-xs font-semibold transition-all",
                        align === entry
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
                onClick={() => setMatchTriggerWidth((prev) => !prev)}
                className={cn(
                  "rounded-lg px-3 py-1 text-xs font-semibold transition-all",
                  matchTriggerWidth
                    ? "bg-primary text-white"
                    : "bg-slate-100 text-slate-600 dark:bg-[#1f2937] dark:text-slate-400",
                )}
              >
                Match trigger width
              </button>
            </div>

            <div className="flex justify-center py-4">
              <div
                ref={triggerRef}
                className={cn(matchTriggerWidth ? "w-full max-w-sm" : "inline-block")}
              >
                <Button
                  variant="outline"
                  className={cn(matchTriggerWidth && "w-full justify-between")}
                  onClick={() => setOpen((prev) => !prev)}
                >
                  Toggle Adaptive Overlay
                </Button>
              </div>
            </div>

            <AdaptivePopover
              triggerRef={triggerRef}
              open={open}
              onOpenChange={setOpen}
              align={align}
              matchTriggerWidth={matchTriggerWidth}
              mobileTitle="Adaptive Overlay"
              mobileDescription="Resize your browser below 640px to preview BottomSheet mode."
            >
              <div className="space-y-3">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  Viewport-Aware Positioning
                </p>
                <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  On desktop screens this panel portals to <code>document.body</code> so it never
                  clips inside overflow containers, and flips above the trigger near viewport edges.
                  Below 640px it renders inside <code>BottomSheet</code>.
                </p>
                <div className="flex justify-end pt-1">
                  <Button size="sm" onClick={() => setOpen(false)}>
                    Got it
                  </Button>
                </div>
              </div>
            </AdaptivePopover>
          </div>
        </section>

        <section id="snippet" className="mb-16">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-primary/10 text-primary">
              <span className="text-sm font-bold">02</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Code Snippet</h2>
          </div>
          <CodeBlock filename="src/ui/AdaptivePopover.tsx" copyText={CODE_SNIPPET}>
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
          <CodeBlock filename="AdaptivePopover.tsx" copyText={COPY_PASTE_SNIPPET}>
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
