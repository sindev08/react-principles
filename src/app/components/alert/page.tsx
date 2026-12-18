"use client";

import { useState } from "react";
import { DocsPageLayout, CliInstallBlock } from "@/features/docs/components";
import { CodeBlock } from "@/features/cookbook/components/CodeBlock";
import { UI_TEMPLATES } from "@/lib/ui-templates.generated";
import { cn } from "@/shared/utils/cn";
import { Alert } from "@/ui/Alert";
import type { AlertSize, AlertVariant } from "@/ui/Alert";

const SIZES: AlertSize[] = ["sm", "md", "lg"];

const TOC_ITEMS = [
  { label: "Theme Preview", href: "#comparison" },
  { label: "Live Demo", href: "#demo" },
  { label: "Code Snippet", href: "#snippet" },
  { label: "Copy-Paste", href: "#copy-paste" },
  { label: "Props", href: "#props" },
];

const STORYBOOK_HREF = "https://storybook.reactprinciples.dev/?path=/story/ui-alert--default";

const VARIANTS: Array<{ variant: AlertVariant; title: string; description: string }> = [
  { variant: "default", title: "Information", description: "System maintenance starts at 22:00 UTC." },
  { variant: "success", title: "Published", description: "Your release is now visible to all workspace members." },
  { variant: "warning", title: "Unsaved changes", description: "You have pending edits that are not yet published." },
  { variant: "error", title: "Payment failed", description: "The latest invoice could not be processed automatically." },
  { variant: "info", title: "Heads up", description: "Team invitations are sent from the workspace email domain." },
];

const CODE_SNIPPET = `import { Alert } from "@/ui/Alert";

// Default: inline 1-row + variant icon + dismissible
<Alert variant="warning" onDismiss={() => setHidden(true)}>
  <Alert.Title>Unsaved changes</Alert.Title>
  <Alert.Description>You have pending edits that are not published yet.</Alert.Description>
  <Alert.Footer>
    <Alert.Action>Review changes</Alert.Action>
  </Alert.Footer>
</Alert>

// Stacked multi-line callout (opt out of inline/dismissible)
<Alert variant="info" inline={false} dismissible={false}>
  <Alert.Title>Scheduled maintenance</Alert.Title>
  <Alert.Description>Systems will be offline from 02:00 to 02:30 UTC.</Alert.Description>
</Alert>`;

const COPY_PASTE_SNIPPET = UI_TEMPLATES.Alert ?? "";

const PROPS_ROWS = [
  { prop: "variant", type: '"default" | "success" | "warning" | "error" | "info"', default: '"default"', description: "Changes semantic styling and automatic variant icon." },
  { prop: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Controls padding, icon size, and base typography scale." },
  { prop: "showIcon", type: "boolean", default: "true", description: "Automatically renders a semantic icon matching the alert variant." },
  { prop: "icon", type: "ReactNode", default: "—", description: "Custom icon element overriding the default variant icon." },
  { prop: "dismissible", type: "boolean", default: "true", description: "Renders a close button in the top-right to dismiss the alert." },
  { prop: "onDismiss", type: "() => void", default: "—", description: "Callback fired when the user clicks the dismiss button." },
  { prop: "inline", type: "boolean", default: "true", description: "Aligns icon, message, and action horizontally on a compact single row." },
  { prop: "className", type: "string", default: "—", description: "Additional classes merged into the alert container." },
];

type ForceTheme = "light" | "dark";

const FORCED_STYLES: Record<AlertVariant, Record<ForceTheme, { container: string; title: string; desc: string }>> = {
  default: {
    light: { container: "border-slate-200 bg-white", title: "text-slate-900", desc: "text-slate-600" },
    dark:  { container: "border-[#1f2937] bg-[#161b22]", title: "text-white", desc: "text-slate-400" },
  },
  success: {
    light: { container: "border-green-300 bg-green-50", title: "text-green-900", desc: "text-green-700" },
    dark:  { container: "border-green-900 bg-green-950/30", title: "text-white", desc: "text-slate-400" },
  },
  warning: {
    light: { container: "border-amber-300 bg-amber-50", title: "text-amber-900", desc: "text-amber-700" },
    dark:  { container: "border-amber-900 bg-amber-950/30", title: "text-white", desc: "text-slate-400" },
  },
  error: {
    light: { container: "border-red-300 bg-red-50", title: "text-red-900", desc: "text-red-700" },
    dark:  { container: "border-red-900 bg-red-950/30", title: "text-white", desc: "text-slate-400" },
  },
  info: {
    light: { container: "border-blue-300 bg-blue-50", title: "text-blue-900", desc: "text-blue-700" },
    dark:  { container: "border-blue-900 bg-blue-950/30", title: "text-white", desc: "text-slate-400" },
  },
};

function ThemedAlertPanel({ dark }: { dark: boolean }) {
  const theme: ForceTheme = dark ? "dark" : "light";
  const shell = dark ? "border-[#1f2937] bg-[#0d1117]" : "border-slate-200 bg-white";
  const iconColors: Record<AlertVariant, string> = {
    default: "text-slate-400",
    success: dark ? "text-green-400" : "text-green-600",
    warning: dark ? "text-amber-400" : "text-amber-600",
    error: dark ? "text-red-400" : "text-red-600",
    info: dark ? "text-blue-400" : "text-blue-600",
  };

  return (
    <div className={`rounded-xl border p-6 space-y-3 ${shell}`}>
      {VARIANTS.map(({ variant, title, description }) => {
        const s = FORCED_STYLES[variant][theme];
        return (
          <div key={variant} role="alert" className={`flex items-center gap-3 rounded-xl border p-4 ${s.container}`}>
            <svg className={`h-4.5 w-4.5 shrink-0 ${iconColors[variant]}`} viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.6" />
              <path d="M10 9v4.5M10 6.5v.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
            </svg>
            <div className="min-w-0 flex-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <h4 className={`text-sm font-semibold ${s.title}`}>{title}</h4>
              <p className={`text-xs leading-relaxed ${s.desc}`}>{description}</p>
            </div>
            <svg className="h-3.5 w-3.5 shrink-0 text-slate-400" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M12 4L4 12M4 4l8 8" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
            </svg>
          </div>
        );
      })}
    </div>
  );
}

export default function AlertDocPage() {
  const [size, setSize] = useState<AlertSize>("md");
  const [showIcon, setShowIcon] = useState(true);
  const [dismissible, setDismissible] = useState(true);
  const [inline, setInline] = useState(true);
  const [resetKey, setResetKey] = useState(0);

  return (
    <DocsPageLayout tocItems={TOC_ITEMS}>
      <div className="max-w-4xl">
        <nav className="flex items-center gap-2 mb-8 text-sm font-medium text-slate-500">
          <span className="transition-colors cursor-pointer hover:text-primary">Components</span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="transition-colors cursor-pointer hover:text-primary">Feedback</span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="text-slate-900 dark:text-white">Alert</span>
        </nav>

        <div className="mb-12">
          <h1 className="mb-4 text-4xl font-black tracking-tight text-slate-900 dark:text-white md:text-5xl">
            Alert
          </h1>
          <p className="text-lg leading-relaxed text-slate-600 dark:text-slate-400">
            Inline callout surface for important context, warnings, and success confirmation inside
            the page layout.
          </p>
          <div className="flex flex-wrap gap-2 mt-6">
            {["Inline Default", "Auto Icons", "Dismissible", "5 Variants", "3 Sizes", "Dark Mode"].map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-slate-200 dark:border-[#1f2937] bg-slate-50 dark:bg-[#161b22] px-3 py-1 text-xs font-medium text-slate-600 dark:text-slate-400"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <CliInstallBlock name="alert" />

        <section id="comparison" className="mb-16">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex items-center justify-center w-8 h-8 rounded-sm bg-primary/10 text-primary">
              <span className="text-sm font-bold">01</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Theme Preview</h2>
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-3 h-3 rounded-full shadow-xs bg-amber-400 shadow-amber-300" />
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Light</span>
              </div>
              <ThemedAlertPanel dark={false} />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-3 h-3 bg-indigo-500 rounded-full shadow-xs shadow-indigo-400" />
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Dark</span>
              </div>
              <ThemedAlertPanel dark />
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
          <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-[#1f2937] dark:bg-[#161b22]">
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
                onClick={() => setShowIcon((prev) => !prev)}
                className={cn(
                  "rounded-lg px-3 py-1 text-xs font-semibold transition-all",
                  showIcon
                    ? "bg-primary text-white"
                    : "bg-slate-100 text-slate-600 dark:bg-[#1f2937] dark:text-slate-400",
                )}
              >
                Icon: {showIcon ? "On" : "Off"}
              </button>

              <button
                type="button"
                onClick={() => setDismissible((prev) => !prev)}
                className={cn(
                  "rounded-lg px-3 py-1 text-xs font-semibold transition-all",
                  dismissible
                    ? "bg-primary text-white"
                    : "bg-slate-100 text-slate-600 dark:bg-[#1f2937] dark:text-slate-400",
                )}
              >
                Dismissible: {dismissible ? "On" : "Off"}
              </button>

              <button
                type="button"
                onClick={() => setInline((prev) => !prev)}
                className={cn(
                  "rounded-lg px-3 py-1 text-xs font-semibold transition-all",
                  inline
                    ? "bg-primary text-white"
                    : "bg-slate-100 text-slate-600 dark:bg-[#1f2937] dark:text-slate-400",
                )}
              >
                Inline 1-Row: {inline ? "On" : "Off"}
              </button>

              {dismissible && (
                <button
                  type="button"
                  onClick={() => setResetKey((k) => k + 1)}
                  className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 dark:border-[#1f2937] dark:text-slate-300 dark:hover:bg-[#1f2937]"
                >
                  Restore dismissed
                </button>
              )}
            </div>

            <div key={resetKey} className="space-y-3">
              {VARIANTS.map(({ variant, title, description }) => (
                <Alert
                  key={variant}
                  variant={variant}
                  size={size}
                  showIcon={showIcon}
                  dismissible={dismissible}
                  inline={inline}
                >
                  {inline ? (
                    <>
                      <span className="text-xs font-medium">
                        <strong>{title}:</strong> {description}
                      </span>
                      {variant === "warning" && (
                        <Alert.Action>Review changes</Alert.Action>
                      )}
                    </>
                  ) : (
                    <>
                      <Alert.Title>{title}</Alert.Title>
                      <Alert.Description>{description}</Alert.Description>
                      {variant === "warning" ? (
                        <Alert.Footer>
                          <Alert.Action>Review changes</Alert.Action>
                        </Alert.Footer>
                      ) : null}
                    </>
                  )}
                </Alert>
              ))}
            </div>
          </div>
        </section>

        <section id="snippet" className="mb-16">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex items-center justify-center w-8 h-8 rounded-sm bg-primary/10 text-primary">
              <span className="text-sm font-bold">03</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Code Snippet</h2>
          </div>
          <CodeBlock filename="src/ui/Alert.tsx" copyText={CODE_SNIPPET}>{CODE_SNIPPET}</CodeBlock>
        </section>

        <section id="copy-paste" className="mb-16">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex items-center justify-center w-8 h-8 rounded-sm bg-primary/10 text-primary">
              <span className="text-sm font-bold">04</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Copy-Paste (Single File)</h2>
          </div>
          <CodeBlock filename="Alert.tsx" copyText={COPY_PASTE_SNIPPET}>{COPY_PASTE_SNIPPET}</CodeBlock>
        </section>

        <section id="props" className="mb-16">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex items-center justify-center w-8 h-8 rounded-sm bg-primary/10 text-primary">
              <span className="text-sm font-bold">05</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Props</h2>
          </div>
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-[#1f2937]">
            <table className="w-full text-sm text-left">
              <thead className="border-b border-slate-200 dark:border-[#1f2937] bg-slate-50 dark:bg-[#161b22]">
                <tr>
                  {["Prop", "Type", "Default", "Description"].map((heading) => (
                    <th key={heading} className="px-4 py-3 text-xs font-semibold tracking-wide uppercase text-slate-500 dark:text-slate-400">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#1f2937] bg-white dark:bg-[#0d1117]">
                {PROPS_ROWS.map((row) => (
                  <tr key={row.prop} className="transition-colors hover:bg-slate-50 dark:hover:bg-[#161b22]">
                    <td className="px-4 py-3"><code className="font-mono text-xs font-semibold text-primary">{row.prop}</code></td>
                    <td className="px-4 py-3 max-w-[260px]"><code className="font-mono text-xs text-slate-600 dark:text-slate-400 wrap-break-word">{row.type}</code></td>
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
