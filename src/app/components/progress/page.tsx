"use client";

import { useState } from "react";
import { DocsPageLayout, CliInstallBlock } from "@/features/docs/components";
import { CodeBlock } from "@/features/cookbook/components/CodeBlock";
import { cn } from "@/shared/utils/cn";
import {
  Progress,
  type ProgressSize,
  type ProgressVariant,
} from "@/ui/Progress";
import { Button } from "@/ui/Button";

const TOC_ITEMS = [
  { label: "Theme Preview", href: "#comparison" },
  { label: "Live Demo", href: "#demo" },
  { label: "Code Snippet", href: "#snippet" },
  { label: "Copy-Paste", href: "#copy-paste" },
  { label: "Props", href: "#props" },
];

const STORYBOOK_HREF = "https://storybook.reactprinciples.dev/?path=/story/ui-progress--default";

const VARIANTS: ProgressVariant[] = ["default", "success", "warning", "error"];
const SIZES: ProgressSize[] = ["sm", "md", "lg"];

const FORCED_FILL: Record<ProgressVariant, string> = {
  default: "bg-[#4628F1]",
  success: "bg-emerald-500",
  warning: "bg-amber-500",
  error: "bg-red-500",
};

const CODE_SNIPPET = `import { Progress } from "@/ui/Progress";

// Compact bar (backward compatible)
<Progress value={72} max={100} />

// Semantic variants, sizes, and header label
<Progress
  value={84}
  variant="success"
  size="lg"
  label="Monthly Target"
  showValue
/>

// Custom value label
<Progress
  value={3}
  max={5}
  variant="warning"
  label="Published Posts"
  showValue
  valueLabel="3 / 5"
/>`;

const COPY_PASTE_SNIPPET = `import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export type ProgressVariant = "default" | "success" | "warning" | "error";
export type ProgressSize = "sm" | "md" | "lg";

export interface ProgressProps extends HTMLAttributes<HTMLDivElement> {
  value: number;
  max?: number;
  variant?: ProgressVariant;
  size?: ProgressSize;
  label?: string;
  showValue?: boolean;
  valueLabel?: string;
}

const VARIANT_CLASSES: Record<ProgressVariant, string> = {
  default: "bg-primary",
  success: "bg-emerald-500",
  warning: "bg-amber-500",
  error: "bg-red-500",
};

const SIZE_CLASSES: Record<ProgressSize, string> = {
  sm: "h-1.5",
  md: "h-2",
  lg: "h-3",
};

export function Progress({
  value,
  max = 100,
  variant = "default",
  size = "md",
  label,
  showValue = false,
  valueLabel,
  className,
  "aria-label": ariaLabel,
  ...props
}: ProgressProps) {
  const safeMax = max > 0 ? max : 100;
  const clamped = Math.min(Math.max(value, 0), safeMax);
  const percentage = (clamped / safeMax) * 100;
  const displayValue = valueLabel ?? \`\${Math.round(percentage)}%\`;

  const hasLabel = label !== undefined && label.length > 0;
  const hasHeader = hasLabel || showValue;

  if (!hasHeader) {
    return (
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={Math.round(clamped)}
        aria-label={ariaLabel}
        className={cn(
          "w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#1f2937]",
          SIZE_CLASSES[size],
          className,
        )}
        {...props}
      >
        <div
          className={cn("h-full rounded-full transition-all duration-300", VARIANT_CLASSES[variant])}
          style={{ width: \`\${percentage}%\` }}
        />
      </div>
    );
  }

  return (
    <div className={cn("w-full space-y-1.5", className)} {...props}>
      <div className={cn("flex items-center gap-2 text-xs", hasLabel ? "justify-between" : "justify-end")}>
        {hasLabel && <span className="font-medium text-slate-700 dark:text-slate-300">{label}</span>}
        {showValue && <span className="font-mono font-semibold text-slate-500 dark:text-slate-400">{displayValue}</span>}
      </div>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={Math.round(clamped)}
        aria-label={ariaLabel ?? label}
        aria-valuetext={valueLabel}
        className={cn("w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#1f2937]", SIZE_CLASSES[size])}
      >
        <div
          className={cn("h-full rounded-full transition-all duration-300", VARIANT_CLASSES[variant])}
          style={{ width: \`\${percentage}%\` }}
        />
      </div>
    </div>
  );
}`;

const PROPS_ROWS = [
  { prop: "value", type: "number", default: "—", description: "Current progress value before clamping." },
  { prop: "max", type: "number", default: "100", description: "Maximum progress range used to calculate the fill percentage." },
  { prop: "variant", type: '"default" | "success" | "warning" | "error"', default: '"default"', description: "Semantic fill color for the progress indicator." },
  { prop: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Track thickness (h-1.5, h-2, or h-3)." },
  { prop: "label", type: "string", default: "—", description: "Optional label rendered above the track and used as fallback aria-label." },
  { prop: "showValue", type: "boolean", default: "false", description: "Displays the formatted progress value above the track." },
  { prop: "valueLabel", type: "string", default: "—", description: "Custom formatted value text (e.g., '3 / 5') overriding percentage display." },
  { prop: "className", type: "string", default: "—", description: "Additional classes merged into the root element." },
];

function ThemedProgressGrid({ dark }: { dark: boolean }) {
  const rows: Array<{ variant: ProgressVariant; label: string; pct: number }> = [
    { variant: "default", label: "Default", pct: 64 },
    { variant: "success", label: "On track", pct: 88 },
    { variant: "warning", label: "Behind", pct: 46 },
    { variant: "error", label: "At risk", pct: 24 },
  ];

  return (
    <div
      className={cn(
        "space-y-4 rounded-xl border p-6",
        dark
          ? "border-[#1f2937] bg-[#0d1117] text-white"
          : "border-slate-200 bg-white text-slate-900",
      )}
    >
      {rows.map((row) => (
        <div key={row.variant} className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className={cn("font-medium", dark ? "text-slate-300" : "text-slate-700")}>
              {row.label}
            </span>
            <span className={cn("font-mono font-semibold", dark ? "text-slate-400" : "text-slate-500")}>
              {row.pct}%
            </span>
          </div>
          <div
            className={cn(
              "h-2 w-full overflow-hidden rounded-full",
              dark ? "bg-[#1f2937]" : "bg-slate-200",
            )}
          >
            <div
              className={cn("h-full rounded-full", FORCED_FILL[row.variant])}
              style={{ width: `${row.pct}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function ProgressDocPage() {
  const [value, setValue] = useState(65);
  const [variant, setVariant] = useState<ProgressVariant>("default");
  const [size, setSize] = useState<ProgressSize>("md");
  const [showLabel, setShowLabel] = useState(true);
  const [showValue, setShowValue] = useState(true);

  return (
    <DocsPageLayout tocItems={TOC_ITEMS}>
      <div className="max-w-4xl">
        <nav className="mb-8 flex items-center gap-2 text-sm font-medium text-slate-500">
          <span className="cursor-pointer transition-colors hover:text-primary">Components</span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="cursor-pointer transition-colors hover:text-primary">Feedback</span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="text-slate-900 dark:text-white">Progress</span>
        </nav>

        <div className="mb-12">
          <h1 className="mb-4 text-4xl font-black tracking-tight text-slate-900 dark:text-white md:text-5xl">
            Progress
          </h1>
          <p className="text-lg leading-relaxed text-slate-600 dark:text-slate-400">
            Linear progress indicator for uploads, target tracking, and loading states. Supports
            semantic status variants, three track thicknesses, and an optional label/value header
            while staying compact when omitted.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {["Accessible", "Dark Mode", "4 Variants", "3 Sizes", "Animated"].map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 dark:border-[#1f2937] dark:bg-[#161b22] dark:text-slate-400"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <CliInstallBlock name="progress" />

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
              <ThemedProgressGrid dark={false} />
            </div>
            <div>
              <div className="mb-3 flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-indigo-500 shadow-xs shadow-indigo-400" />
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Dark</span>
              </div>
              <ThemedProgressGrid dark />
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
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FF4785] opacity-75"></span>
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#FF4785]"></span>
            </span>
            <p className="flex-1 text-xs text-slate-500 dark:text-slate-400">Explore all variants and interactive states in Storybook.</p>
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
                <div className="flex flex-wrap gap-1.5">
                  {VARIANTS.map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setVariant(v)}
                      className={cn(
                        "rounded-lg px-3 py-1 text-xs font-semibold capitalize transition-all",
                        variant === v
                          ? "bg-primary text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-[#1f2937] dark:text-slate-400 dark:hover:bg-[#2d3748]",
                      )}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Size
                </span>
                <div className="flex gap-1.5">
                  {SIZES.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSize(s)}
                      className={cn(
                        "rounded-lg px-3 py-1 text-xs font-semibold transition-all",
                        size === s
                          ? "bg-primary text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-[#1f2937] dark:text-slate-400 dark:hover:bg-[#2d3748]",
                      )}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowLabel((prev) => !prev)}
                  className={cn(
                    "rounded-lg px-3 py-1 text-xs font-semibold transition-all",
                    showLabel
                      ? "bg-primary text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-[#1f2937] dark:text-slate-400 dark:hover:bg-[#2d3748]",
                  )}
                >
                  Label
                </button>
                <button
                  type="button"
                  onClick={() => setShowValue((prev) => !prev)}
                  className={cn(
                    "rounded-lg px-3 py-1 text-xs font-semibold transition-all",
                    showValue
                      ? "bg-primary text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-[#1f2937] dark:text-slate-400 dark:hover:bg-[#2d3748]",
                  )}
                >
                  Show value
                </button>
              </div>
            </div>

            <Progress
              value={value}
              variant={variant}
              size={size}
              label={showLabel ? "Deployment Progress" : undefined}
              showValue={showValue}
            />

            <div className="flex items-center gap-2">
              <Button size="sm" onClick={() => setValue((current) => Math.max(current - 10, 0))}>-10</Button>
              <Button size="sm" onClick={() => setValue((current) => Math.min(current + 10, 100))}>+10</Button>
              <span className="text-xs text-slate-500 dark:text-slate-400">{value}%</span>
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
          <CodeBlock filename="src/ui/Progress.tsx" copyText={CODE_SNIPPET}>{CODE_SNIPPET}</CodeBlock>
        </section>

        <section id="copy-paste" className="mb-16">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-primary/10 text-primary">
              <span className="text-sm font-bold">04</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Copy-Paste (Single File)</h2>
          </div>
          <CodeBlock filename="Progress.tsx" copyText={COPY_PASTE_SNIPPET}>{COPY_PASTE_SNIPPET}</CodeBlock>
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
                    <th key={heading} className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white dark:divide-[#1f2937] dark:bg-[#0d1117]">
                {PROPS_ROWS.map((row) => (
                  <tr key={row.prop} className="transition-colors hover:bg-slate-50 dark:hover:bg-[#161b22]">
                    <td className="px-4 py-3"><code className="font-mono text-xs font-semibold text-primary">{row.prop}</code></td>
                    <td className="max-w-[220px] px-4 py-3"><code className="wrap-break-word font-mono text-xs text-slate-600 dark:text-slate-400">{row.type}</code></td>
                    <td className="px-4 py-3"><code className="font-mono text-xs text-slate-500 dark:text-slate-400">{row.default}</code></td>
                    <td className="px-4 py-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{row.description}</td>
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
