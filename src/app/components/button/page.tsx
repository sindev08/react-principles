"use client";

import { useState } from "react";
import { DocsPageLayout, CliInstallBlock } from "@/features/docs/components";
import { getStorybookComponentUrl } from "@/features/docs/lib/storybook";
import { CodeBlock } from "@/features/cookbook/components/CodeBlock";
import { UI_TEMPLATES } from "@/lib/ui-templates.generated";
import { cn } from "@/shared/utils/cn";
import { Button } from "@/ui/Button";
import type { ButtonVariant, ButtonSize } from "@/ui/Button";

const TOC_ITEMS = [
  { label: "Theme Preview", href: "#comparison" },
  { label: "Live Demo", href: "#demo" },
  { label: "Code Snippet", href: "#snippet" },
  { label: "Copy-Paste", href: "#copy-paste" },
  { label: "Props", href: "#props" },
];

const STORYBOOK_HREF = getStorybookComponentUrl("button");

type VariantMeta = { variant: ButtonVariant; label: string };

const VARIANTS: VariantMeta[] = [
  { variant: "primary", label: "Primary" },
  { variant: "secondary", label: "Secondary" },
  { variant: "outline", label: "Outline" },
  { variant: "ghost", label: "Ghost" },
  { variant: "success", label: "Success" },
  { variant: "destructive", label: "Destructive" },
  { variant: "link", label: "Link" },
];

const SIZES: ButtonSize[] = ["xs", "sm", "md", "lg"];
const ICON_SIZES: ButtonSize[] = ["icon-xs", "icon-sm", "icon", "icon-lg"];

const FORCED_LIGHT: Record<ButtonVariant, string> = {
  primary: "bg-[#4628F1] text-white",
  secondary: "bg-slate-100 text-slate-900",
  ghost: "text-slate-700",
  destructive: "bg-red-600 text-white",
  outline: "border border-slate-300 text-slate-700",
  success: "bg-emerald-600 text-white",
  link: "text-[#4628F1] underline-offset-4 hover:underline",
};

const FORCED_DARK: Record<ButtonVariant, string> = {
  primary: "bg-[#4628F1] text-white",
  secondary: "bg-slate-800 text-slate-100",
  ghost: "text-slate-300",
  destructive: "bg-red-700 text-white",
  outline: "border border-slate-600 text-slate-300",
  success: "bg-emerald-600 text-white",
  link: "text-[#7B66FF] underline-offset-4 hover:underline",
};

const BASE_BTN =
  "inline-flex items-center justify-center font-semibold rounded-lg text-sm px-4 py-2 h-9 transition-all";

const CODE_SNIPPET = `import { Button } from "@/ui/Button";

// Semantic variants
<Button variant="primary">Save changes</Button>
<Button variant="secondary">Cancel</Button>
<Button variant="outline">View details</Button>
<Button variant="ghost">Dismiss</Button>
<Button variant="success">Approve release</Button>
<Button variant="destructive">Delete account</Button>
<Button variant="link">Documentation</Button>

// Text sizes & icon-only sizes
<Button size="xs">Extra Small</Button>
<Button size="sm">Small</Button>
<Button size="md">Medium</Button>
<Button size="lg">Large</Button>
<Button size="icon" variant="outline" aria-label="Create">
  <PlusIcon />
</Button>`;

const COPY_PASTE_SNIPPET = UI_TEMPLATES.Button ?? "";

const PROPS_ROWS = [
  {
    prop: "variant",
    type: '"primary" | "secondary" | "ghost" | "destructive" | "outline" | "success" | "link"',
    default: '"primary"',
    description: "Visual style of the button.",
  },
  {
    prop: "size",
    type: '"xs" | "sm" | "md" | "lg" | "icon-xs" | "icon-sm" | "icon" | "icon-lg"',
    default: '"md"',
    description: "Controls height, padding, font size, or square icon dimensions.",
  },
  {
    prop: "isLoading",
    type: "boolean",
    default: "false",
    description: "Shows an inline spinner and disables the button while true.",
  },
  {
    prop: "disabled",
    type: "boolean",
    default: "false",
    description: "Disables interaction and reduces opacity.",
  },
  {
    prop: "asChild",
    type: "boolean",
    default: "false",
    description: "Clones the child element with button styling instead of rendering a <button>.",
  },
  {
    prop: "children",
    type: "ReactNode",
    default: "—",
    description: "Button label or icon content.",
  },
  {
    prop: "className",
    type: "string",
    default: "—",
    description: "Extra CSS classes merged via cn().",
  },
];

function PlusSvg() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M8 3.5V12.5M3.5 8H12.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ThemedButtonGrid({ theme }: { theme: "light" | "dark" }) {
  const d = theme === "dark";
  const forced = d ? FORCED_DARK : FORCED_LIGHT;

  return (
    <div
      className={cn(
        "rounded-xl border p-6",
        d ? "border-[#1f2937] bg-[#0d1117]" : "border-slate-200 bg-white",
      )}
    >
      <div className="flex flex-wrap gap-2.5">
        {VARIANTS.map(({ variant, label }) => (
          <button
            key={variant}
            type="button"
            className={cn(BASE_BTN, forced[variant])}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          className={cn(
            "inline-flex h-6 items-center justify-center rounded-lg px-2.5 py-1 text-xs font-semibold",
            forced.primary,
          )}
        >
          XS
        </button>
        <button
          type="button"
          className={cn(
            "inline-flex h-7 items-center justify-center rounded-lg px-3 py-1.5 text-xs font-semibold",
            forced.secondary,
          )}
        >
          Small
        </button>
        <button
          type="button"
          className={cn(
            "inline-flex h-9 items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold",
            forced.outline,
          )}
        >
          Medium
        </button>
        <button
          type="button"
          className={cn(
            "inline-flex h-11 items-center justify-center rounded-lg px-6 py-2.5 text-base font-semibold",
            forced.success,
          )}
        >
          Large
        </button>
      </div>
    </div>
  );
}

export default function ButtonDocPage() {
  const [activeVariant, setActiveVariant] = useState<ButtonVariant>("primary");
  const [activeSize, setActiveSize] = useState<ButtonSize>("md");
  const [isLoading, setIsLoading] = useState(false);
  const [isDisabled, setIsDisabled] = useState(false);

  const handleLoadingDemo = () => {
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 2000);
  };

  return (
    <DocsPageLayout tocItems={TOC_ITEMS}>
      <div className="max-w-4xl">
        <nav className="mb-8 flex items-center gap-2 text-sm font-medium text-slate-500">
          <span className="cursor-pointer transition-colors hover:text-primary">Components</span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="cursor-pointer transition-colors hover:text-primary">General</span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="text-slate-900 dark:text-white">Button</span>
        </nav>

        <div className="mb-12">
          <h1 className="mb-4 text-4xl font-black tracking-tight text-slate-900 dark:text-white md:text-5xl">
            Button
          </h1>
          <p className="text-lg leading-relaxed text-slate-600 dark:text-slate-400">
            Triggers an action or event. Supports seven semantic variants, four text sizes, four
            dedicated square icon sizes, tactile active feedback, loading state, and{" "}
            <code>forwardRef</code> + <code>asChild</code> composition.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {["Accessible", "Dark Mode", "7 Variants", "Icon Sizes", "Loading State"].map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 dark:border-[#1f2937] dark:bg-[#161b22] dark:text-slate-400"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <CliInstallBlock name="button" />

        <section id="comparison" className="mb-16">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-primary/10 text-primary">
              <span className="text-sm font-bold">01</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Theme Preview</h2>
          </div>
          <p className="mb-8 leading-relaxed text-slate-600 dark:text-slate-400">
            All seven variants and text sizes across light and dark surfaces.
          </p>
          <div className="grid gap-6 lg:grid-cols-2">
            <div>
              <div className="mb-3 flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-amber-400 shadow-xs shadow-amber-300" />
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Light</span>
              </div>
              <ThemedButtonGrid theme="light" />
            </div>
            <div>
              <div className="mb-3 flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-indigo-500 shadow-xs shadow-indigo-400" />
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Dark</span>
              </div>
              <ThemedButtonGrid theme="dark" />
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
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Variant
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {VARIANTS.map(({ variant, label }) => (
                    <button
                      key={variant}
                      type="button"
                      onClick={() => setActiveVariant(variant)}
                      className={cn(
                        "rounded-lg px-3 py-1 text-xs font-semibold transition-all",
                        activeVariant === variant
                          ? "bg-primary text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-[#1f2937] dark:text-slate-400",
                      )}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Size
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {SIZES.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setActiveSize(s)}
                      className={cn(
                        "rounded-lg px-3 py-1 text-xs font-semibold transition-all",
                        activeSize === s
                          ? "bg-primary text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-[#1f2937] dark:text-slate-400",
                      )}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 border-t border-slate-100 pt-2 dark:border-[#1f2937]">
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={isDisabled}
                  onChange={(e) => setIsDisabled(e.target.checked)}
                  className="rounded-sm border-slate-300 accent-primary dark:border-slate-600"
                />
                <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  disabled
                </span>
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-4 border-t border-slate-100 py-4 dark:border-[#1f2937]">
              <Button variant={activeVariant} size={activeSize} disabled={isDisabled}>
                Click me
              </Button>
              <Button
                variant={activeVariant}
                size={activeSize}
                isLoading={isLoading}
                disabled={isDisabled}
                onClick={handleLoadingDemo}
              >
                {isLoading ? "Loading..." : "Try loading"}
              </Button>
            </div>

            <div className="border-t border-slate-100 pt-4 dark:border-[#1f2937]">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Icon Button Sizes (icon-xs · icon-sm · icon · icon-lg)
              </p>
              <div className="flex flex-wrap items-center gap-3">
                {ICON_SIZES.map((iconSize) => (
                  <Button
                    key={iconSize}
                    variant={activeVariant === "link" ? "outline" : activeVariant}
                    size={iconSize}
                    disabled={isDisabled}
                    aria-label={`Icon button ${iconSize}`}
                  >
                    <PlusSvg />
                  </Button>
                ))}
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
          <CodeBlock filename="src/ui/Button.tsx" copyText={CODE_SNIPPET}>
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
          <CodeBlock filename="Button.tsx" copyText={COPY_PASTE_SNIPPET}>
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
          <p className="mb-6 text-sm text-slate-600 dark:text-slate-400">
            Forwards <code className="font-mono text-primary">ref</code> to{" "}
            <code className="rounded-sm bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-primary dark:bg-[#1f2937]">
              HTMLButtonElement
            </code>{" "}
            and extends all native button attributes.
          </p>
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
