"use client";

import { useState } from "react";
import { DocsPageLayout, CliInstallBlock } from "@/features/docs/components";
import { getStorybookComponentUrl } from "@/features/docs/lib/storybook";
import { CodeBlock } from "@/features/cookbook/components/CodeBlock";
import { UI_TEMPLATES } from "@/lib/ui-templates.generated";
import { cn } from "@/shared/utils/cn";
import {
  ViewportGuide,
  type ViewportAspectRatio,
  type ViewportGridColor,
  type ViewportGuideSize,
} from "@/ui/ViewportGuide";

const TOC_ITEMS = [
  { label: "Live Demo", href: "#demo" },
  { label: "Code Snippet", href: "#snippet" },
  { label: "Copy-Paste", href: "#copy-paste" },
  { label: "Props", href: "#props" },
];

const STORYBOOK_HREF = getStorybookComponentUrl("viewport-guide");
const ASPECT_RATIOS: ViewportAspectRatio[] = ["9/16", "16/9", "4/5", "1/1"];
const GRID_COLORS: ViewportGridColor[] = ["primary", "light", "dark"];
const SIZES: ViewportGuideSize[] = ["sm", "md", "lg"];

const CODE_SNIPPET = `import { ViewportGuide } from "@/ui/ViewportGuide";

<ViewportGuide
  aspectRatio="9/16"
  size="md"
  showGrid
  showSafeZones
  safeZoneLabels
  gridColor="primary"
  toolbar
>
  <video src="/preview.mp4" className="h-full w-full object-cover" />
</ViewportGuide>`;

const COPY_PASTE_SNIPPET = UI_TEMPLATES.ViewportGuide ?? "";

const PROPS_ROWS = [
  { prop: "aspectRatio", type: '"9/16" | "16/9" | "4/5" | "1/1"', default: '"9/16"', description: "Sets the canvas aspect ratio and safe-zone layout style." },
  { prop: "showGrid", type: "boolean", default: "true", description: "Toggles the rule-of-thirds grid and center crosshair overlay." },
  { prop: "showSafeZones", type: "boolean", default: "false", description: "Displays social UI safe margins (9/16 & 4/5) or title-safe inset (16/9 & 1/1)." },
  { prop: "safeZoneLabels", type: "boolean", default: "true", description: "Shows monospace labels inside safe-zone overlays." },
  { prop: "zoom", type: "number", default: "1", description: "Scales the inner viewport stage content." },
  { prop: "gridColor", type: '"light" | "dark" | "primary"', default: '"primary"', description: "Color theme for the rule-of-thirds lines and crosshair." },
  { prop: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Controls max container width." },
  { prop: "toolbar", type: "boolean", default: "false", description: "Renders compact top-right overlay toggle pills for Grid and Safe Zones." },
  { prop: "onShowGridChange", type: "(show: boolean) => void", default: "—", description: "Callback fired when toolbar Grid button is toggled." },
  { prop: "onShowSafeZonesChange", type: "(show: boolean) => void", default: "—", description: "Callback fired when toolbar Safe Zones button is toggled." },
  { prop: "children", type: "ReactNode", default: "—", description: "Canvas content rendered beneath the guide overlays." },
  { prop: "className", type: "string", default: "—", description: "Additional classes merged into the outer wrapper." },
];

export default function ViewportGuideDocPage() {
  const [aspectRatio, setAspectRatio] = useState<ViewportAspectRatio>("9/16");
  const [gridColor, setGridColor] = useState<ViewportGridColor>("primary");
  const [size, setSize] = useState<ViewportGuideSize>("sm");
  const [showGrid, setShowGrid] = useState(true);
  const [showSafeZones, setShowSafeZones] = useState(true);
  const [safeZoneLabels, setSafeZoneLabels] = useState(true);

  return (
    <DocsPageLayout tocItems={TOC_ITEMS}>
      <div className="max-w-4xl">
        <nav className="mb-8 flex items-center gap-2 text-sm font-medium text-slate-500">
          <span className="cursor-pointer transition-colors hover:text-primary">Components</span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="cursor-pointer transition-colors hover:text-primary">Media</span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="text-slate-900 dark:text-white">Viewport Guide</span>
        </nav>

        <div className="mb-12">
          <h1 className="mb-4 text-4xl font-black tracking-tight text-slate-900 dark:text-white md:text-5xl">
            Viewport Guide
          </h1>
          <p className="text-lg leading-relaxed text-slate-600 dark:text-slate-400">
            Aspect-ratio preview wrapper with non-destructive rule-of-thirds guides, center
            crosshair, social safe-zone margins, and optional overlay toggle toolbar.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {["Accessible", "Dark Mode", "3 Sizes", "4 Aspect Ratios", "Safe Zones"].map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 dark:border-[#1f2937] dark:bg-[#161b22] dark:text-slate-400"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <CliInstallBlock name="viewport-guide" />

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
              Explore grid colors and aspect ratios in Storybook.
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
                  Aspect
                </span>
                <div className="flex gap-1.5">
                  {ASPECT_RATIOS.map((entry) => (
                    <button
                      key={entry}
                      type="button"
                      onClick={() => setAspectRatio(entry)}
                      className={cn(
                        "rounded-lg px-2.5 py-1 font-mono text-xs font-semibold transition-all",
                        aspectRatio === entry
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
                  Grid Color
                </span>
                <div className="flex gap-1.5">
                  {GRID_COLORS.map((entry) => (
                    <button
                      key={entry}
                      type="button"
                      onClick={() => setGridColor(entry)}
                      className={cn(
                        "rounded-lg px-2.5 py-1 text-xs font-semibold transition-all",
                        gridColor === entry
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
                onClick={() => setSafeZoneLabels((prev) => !prev)}
                className={cn(
                  "rounded-lg px-3 py-1 text-xs font-semibold transition-all",
                  safeZoneLabels
                    ? "bg-primary text-white"
                    : "bg-slate-100 text-slate-600 dark:bg-[#1f2937] dark:text-slate-400",
                )}
              >
                Labels
              </button>
            </div>

            <div className="flex justify-center rounded-xl border border-slate-100 bg-slate-50 p-4 dark:border-[#1f2937] dark:bg-[#0d1117]">
              <ViewportGuide
                aspectRatio={aspectRatio}
                size={size}
                gridColor={gridColor}
                showGrid={showGrid}
                showSafeZones={showSafeZones}
                safeZoneLabels={safeZoneLabels}
                toolbar
                onShowGridChange={setShowGrid}
                onShowSafeZonesChange={setShowSafeZones}
              >
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 p-6 text-center text-white">
                  <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 font-mono text-[11px]">
                    {aspectRatio} Composition
                  </span>
                  <p className="mt-3 text-base font-bold">Focal Anchor Zone</p>
                  <p className="mt-1 max-w-[220px] text-xs text-slate-300">
                    Toggle Grid and Safe Zones in the top-right pill bar.
                  </p>
                </div>
              </ViewportGuide>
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
          <CodeBlock filename="src/ui/ViewportGuide.tsx" copyText={CODE_SNIPPET}>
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
          <CodeBlock filename="ViewportGuide.tsx" copyText={COPY_PASTE_SNIPPET}>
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
