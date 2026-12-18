"use client";

import { useState } from "react";
import { DocsPageLayout, CliInstallBlock } from "@/features/docs/components";
import { CodeBlock } from "@/features/cookbook/components/CodeBlock";
import { cn } from "@/shared/utils/cn";
import { Badge } from "@/ui/Badge";
import type { BadgeVariant, BadgeSize } from "@/ui/Badge";

const TOC_ITEMS = [
  { label: "Theme Preview", href: "#comparison" },
  { label: "Live Demo", href: "#demo" },
  { label: "Code Snippet", href: "#snippet" },
  { label: "Copy-Paste", href: "#copy-paste" },
  { label: "Props", href: "#props" },
];

const STORYBOOK_HREF = "https://storybook.reactprinciples.dev/?path=/story/ui-badge--default";

type VariantMeta = { variant: BadgeVariant; label: string };

const VARIANTS: VariantMeta[] = [
  { variant: "default", label: "Default" },
  { variant: "success", label: "Success" },
  { variant: "warning", label: "Warning" },
  { variant: "error", label: "Error" },
  { variant: "info", label: "Info" },
  { variant: "outline", label: "Outline" },
];

const FORCED_LIGHT: Record<BadgeVariant, string> = {
  default: "bg-slate-100 text-slate-700",
  success: "bg-green-100 text-green-700",
  warning: "bg-amber-100 text-amber-700",
  error: "bg-red-100 text-red-700",
  info: "bg-blue-100 text-blue-700",
  outline: "border border-slate-300 text-slate-600",
};

const FORCED_DARK: Record<BadgeVariant, string> = {
  default: "bg-slate-800 text-slate-300",
  success: "bg-green-900/40 text-green-400",
  warning: "bg-amber-900/40 text-amber-400",
  error: "bg-red-900/40 text-red-400",
  info: "bg-blue-900/40 text-blue-400",
  outline: "border border-slate-600 text-slate-400",
};

const SIZES: BadgeSize[] = ["sm", "md", "lg"];

const CODE_SNIPPET = `import { Badge } from "@/ui/Badge";

// Variants
<Badge variant="default">Default</Badge>
<Badge variant="success">Active</Badge>
<Badge variant="warning">Pending</Badge>
<Badge variant="error">Inactive</Badge>
<Badge variant="info">Review</Badge>
<Badge variant="outline">Draft</Badge>

// Status dot & inline icon
<Badge variant="success" dot>Live</Badge>
<Badge variant="info" icon={<SparkIcon />}>AI Ready</Badge>

// Sizes
<Badge size="sm" variant="success">Small</Badge>
<Badge size="md" variant="info">Medium</Badge>
<Badge size="lg" variant="default">Large</Badge>`;

const COPY_PASTE_SNIPPET = `import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export type BadgeVariant = "default" | "success" | "warning" | "error" | "info" | "outline";
export type BadgeSize = "sm" | "md" | "lg";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
  dot?: boolean;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  default: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  success: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400",
  warning: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400",
  error: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400",
  info: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400",
  outline: "border border-slate-300 text-slate-600 dark:border-slate-600 dark:text-slate-400",
};

const DOT_CLASSES: Record<BadgeVariant, string> = {
  default: "bg-slate-500 dark:bg-slate-400",
  success: "bg-green-500 dark:bg-green-400",
  warning: "bg-amber-500 dark:bg-amber-400",
  error: "bg-red-500 dark:bg-red-400",
  info: "bg-blue-500 dark:bg-blue-400",
  outline: "bg-slate-500 dark:bg-slate-400",
};

const SIZE_CLASSES: Record<BadgeSize, string> = {
  sm: "text-[10px] px-2 py-0.5 gap-1 [&_svg]:size-2.5",
  md: "text-xs px-2.5 py-0.5 gap-1.5 [&_svg]:size-3",
  lg: "text-sm px-3 py-1 gap-1.5 [&_svg]:size-3.5",
};

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { variant = "default", size = "md", dot = false, icon, children, className, ...props },
  ref,
) {
  return (
    <span
      ref={ref}
      className={cn(
        "inline-flex items-center font-medium rounded-full",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className,
      )}
      {...props}
    >
      {dot && (
        <span
          aria-hidden="true"
          className={cn("h-1.5 w-1.5 shrink-0 rounded-full", DOT_CLASSES[variant])}
        />
      )}
      {icon !== undefined && icon !== null && (
        <span aria-hidden="true" className="inline-flex shrink-0 items-center justify-center">
          {icon}
        </span>
      )}
      {children}
    </span>
  );
});`;

const PROPS_ROWS = [
  { prop: "variant", type: '"default" | "success" | "warning" | "error" | "info" | "outline"', required: false, default: '"default"', description: "Controls the color scheme of the badge." },
  { prop: "size", type: '"sm" | "md" | "lg"', required: false, default: '"md"', description: "Controls padding, font size, and icon/dot spacing." },
  { prop: "dot", type: "boolean", required: false, default: "false", description: "Renders a leading semantic status dot matching the active variant." },
  { prop: "icon", type: "ReactNode", required: false, default: "—", description: "Optional leading icon rendered with consistent flex spacing." },
  { prop: "children", type: "ReactNode", required: true, default: "—", description: "The label content displayed inside the badge." },
  { prop: "className", type: "string", required: false, default: "—", description: "Additional CSS classes merged via cn()." },
];

function DemoBadgeIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M8 1.75L9.5 6.5L14.25 8L9.5 9.5L8 14.25L6.5 9.5L1.75 8L6.5 6.5L8 1.75Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// ─── Forced-theme preview ─────────────────────────────────────────────────────

function ThemedBadgeGrid({ theme }: { theme: "light" | "dark" }) {
  const d = theme === "dark";
  const bg = d ? "bg-[#0d1117]" : "bg-white";
  const border = d ? "border-[#1f2937]" : "border-slate-200";
  const forced = d ? FORCED_DARK : FORCED_LIGHT;
  const label = d ? "text-slate-400" : "text-slate-500";

  return (
    <div className={cn("space-y-5 rounded-xl border p-6", border, bg)}>
      <div className="flex flex-wrap gap-2">
        {VARIANTS.map(({ variant, label: text }) => (
          <span
            key={variant}
            className={cn(
              "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
              forced[variant],
            )}
          >
            {text}
          </span>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className={cn("text-[10px]", label)}>sm →</span>
        <span
          className={cn(
            "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium",
            forced.success,
          )}
        >
          Active
        </span>
        <span className={cn("ml-2 text-[10px]", label)}>md →</span>
        <span
          className={cn(
            "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
            forced.info,
          )}
        >
          Review
        </span>
        <span className={cn("ml-2 text-[10px]", label)}>lg →</span>
        <span
          className={cn(
            "inline-flex items-center rounded-full px-3 py-1 text-sm font-medium",
            forced.warning,
          )}
        >
          Pending
        </span>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function BadgeDocPage() {
  const [activeSize, setActiveSize] = useState<BadgeSize>("md");
  const [activeVariant, setActiveVariant] = useState<BadgeVariant | "all">("all");
  const [showDot, setShowDot] = useState(false);
  const [showIcon, setShowIcon] = useState(false);

  const visibleVariants =
    activeVariant === "all"
      ? VARIANTS
      : VARIANTS.filter((item) => item.variant === activeVariant);

  return (
    <DocsPageLayout tocItems={TOC_ITEMS}>
      <div className="max-w-4xl">
        {/* Breadcrumb */}
        <nav className="mb-8 flex items-center gap-2 text-sm font-medium text-slate-500">
          <span className="cursor-pointer transition-colors hover:text-primary">Components</span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="cursor-pointer transition-colors hover:text-primary">General</span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="text-slate-900 dark:text-white">Badge</span>
        </nav>

        {/* Header */}
        <div className="mb-12">
          <h1 className="mb-4 text-4xl font-black tracking-tight text-slate-900 dark:text-white md:text-5xl">
            Badge
          </h1>
          <p className="text-lg leading-relaxed text-slate-600 dark:text-slate-400">
            A small visual indicator used to highlight status, category, or count. Supports
            multiple semantic variants, optional status dots, leading icons, and three sizes with
            automatic dark mode support.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {["Accessible", "Dark Mode", "6 Variants", "3 Sizes", "Dot & Icon"].map((tag) => (
              <span key={tag} className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 dark:border-[#1f2937] dark:bg-[#161b22] dark:text-slate-400">
                {tag}
              </span>
            ))}
          </div>
        </div>

        <CliInstallBlock name="badge" />

        {/* 01 Theme Preview */}
        <section id="comparison" className="mb-16">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-primary/10 text-primary">
              <span className="text-sm font-bold">01</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Theme Preview</h2>
          </div>
          <p className="mb-8 leading-relaxed text-slate-600 dark:text-slate-400">
            All six variants across both themes — rendered with forced styling so the comparison
            is accurate regardless of the current app theme.
          </p>
          <div className="grid gap-6 lg:grid-cols-2">
            <div>
              <div className="mb-3 flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-amber-400 shadow-xs shadow-amber-300" />
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Light</span>
              </div>
              <ThemedBadgeGrid theme="light" />
            </div>
            <div>
              <div className="mb-3 flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-indigo-500 shadow-xs shadow-indigo-400" />
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Dark</span>
              </div>
              <ThemedBadgeGrid theme="dark" />
            </div>
          </div>
        </section>

        {/* 02 Live Demo */}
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
          <div className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-xs dark:border-[#1f2937] dark:bg-[#161b22]">
            <div className="flex flex-wrap items-center gap-4">
              {/* Size selector */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Size</span>
                <div className="flex gap-1.5">
                  {SIZES.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setActiveSize(s)}
                      className={cn(
                        "rounded-lg px-3 py-1 text-xs font-semibold transition-all",
                        activeSize === s
                          ? "bg-primary text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-[#1f2937] dark:text-slate-400 dark:hover:bg-[#2d3748]",
                      )}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Variant filter */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Variant</span>
                <div className="flex flex-wrap gap-1.5">
                  {(["all", ...VARIANTS.map((v) => v.variant)] as const).map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setActiveVariant(v)}
                      className={cn(
                        "rounded-lg px-2.5 py-1 text-xs font-semibold capitalize transition-all",
                        activeVariant === v
                          ? "bg-primary text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-[#1f2937] dark:text-slate-400 dark:hover:bg-[#2d3748]",
                      )}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>

              {/* Dot & Icon toggles */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowDot((prev) => !prev)}
                  className={cn(
                    "rounded-lg px-3 py-1 text-xs font-semibold transition-all",
                    showDot
                      ? "bg-primary text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-[#1f2937] dark:text-slate-400 dark:hover:bg-[#2d3748]",
                  )}
                >
                  Dot
                </button>
                <button
                  type="button"
                  onClick={() => setShowIcon((prev) => !prev)}
                  className={cn(
                    "rounded-lg px-3 py-1 text-xs font-semibold transition-all",
                    showIcon
                      ? "bg-primary text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-[#1f2937] dark:text-slate-400 dark:hover:bg-[#2d3748]",
                  )}
                >
                  Icon
                </button>
              </div>
            </div>

            {/* Rendered badges */}
            <div className="flex flex-wrap items-center gap-3">
              {visibleVariants.map(({ variant, label }) => (
                <Badge
                  key={variant}
                  variant={variant}
                  size={activeSize}
                  dot={showDot}
                  icon={showIcon ? <DemoBadgeIcon /> : undefined}
                >
                  {label}
                </Badge>
              ))}
            </div>
          </div>
        </section>

        {/* 03 Code Snippet */}
        <section id="snippet" className="mb-16">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-primary/10 text-primary">
              <span className="text-sm font-bold">03</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Code Snippet</h2>
          </div>
          <CodeBlock filename="src/ui/Badge.tsx" copyText={CODE_SNIPPET}>
            {CODE_SNIPPET}
          </CodeBlock>
          <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
            Backward compatible: API lama <code className="font-mono">{"<Badge />"}</code> tetap didukung, canonical style pakai
            <code className="font-mono"> {"<Badge />"}</code>.
          </p>
        </section>

        {/* 04 Copy-Paste */}
        <section id="copy-paste" className="mb-16">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-primary/10 text-primary">
              <span className="text-sm font-bold">04</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Copy-Paste (Single File)</h2>
          </div>
          <CodeBlock filename="Badge.tsx" copyText={COPY_PASTE_SNIPPET}>
            {COPY_PASTE_SNIPPET}
          </CodeBlock>
        </section>

        {/* 05 Props */}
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
                    <th key={h} className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white dark:divide-[#1f2937] dark:bg-[#0d1117]">
                {PROPS_ROWS.map((row) => (
                  <tr key={row.prop} className="transition-colors hover:bg-slate-50 dark:hover:bg-[#161b22]">
                    <td className="px-4 py-3">
                      <code className="font-mono text-xs font-semibold text-primary">{row.prop}</code>
                    </td>
                    <td className="max-w-[200px] px-4 py-3">
                      <code className="wrap-break-word font-mono text-xs text-slate-600 dark:text-slate-400">{row.type}</code>
                    </td>
                    <td className="px-4 py-3">
                      <code className="font-mono text-xs text-slate-500 dark:text-slate-400">{row.default}</code>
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
