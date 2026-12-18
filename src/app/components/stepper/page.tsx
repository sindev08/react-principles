"use client";

import { useState } from "react";
import { DocsPageLayout, CliInstallBlock } from "@/features/docs/components";
import { getStorybookComponentUrl } from "@/features/docs/lib/storybook";
import { CodeBlock } from "@/features/cookbook/components/CodeBlock";
import { UI_TEMPLATES } from "@/lib/ui-templates.generated";
import { cn } from "@/shared/utils/cn";
import { Button } from "@/ui/Button";
import {
  Stepper,
  type StepperOrientation,
  type StepperSize,
  type StepperStep,
} from "@/ui/Stepper";

const TOC_ITEMS = [
  { label: "Theme Preview", href: "#comparison" },
  { label: "Live Demo", href: "#demo" },
  { label: "Code Snippet", href: "#snippet" },
  { label: "Copy-Paste", href: "#copy-paste" },
  { label: "Props", href: "#props" },
];

const STORYBOOK_HREF = getStorybookComponentUrl("stepper");
const ORIENTATIONS: StepperOrientation[] = ["horizontal", "vertical"];
const SIZES: StepperSize[] = ["sm", "md", "lg"];

const DEMO_STEPS: StepperStep[] = [
  {
    id: "architecture",
    title: "Architecture",
    description: "Select Next.js App Router or Vite SPA",
  },
  {
    id: "tokens",
    title: "Design Tokens",
    description: "Palette, typography, and border radius",
  },
  {
    id: "integrations",
    title: "Integrations",
    description: "Analytics and error reporting",
    optional: true,
  },
  {
    id: "deploy",
    title: "Review & Ship",
    description: "Generate production starter",
  },
];

const PIPELINE_DEMO_STEPS: StepperStep[] = [
  {
    id: "architecture",
    title: "Architecture",
    description: "Select Next.js App Router or Vite SPA",
    status: "completed",
    meta: "1.2s",
  },
  {
    id: "tokens",
    title: "Design Tokens",
    description: "Applying palette & typography",
    status: "in_progress",
    meta: "68%",
  },
  {
    id: "integrations",
    title: "Integrations",
    description: "Webhook verification failed",
    status: "error",
    meta: "Retry",
  },
  {
    id: "deploy",
    title: "Review & Ship",
    description: "Generate production starter",
    status: "pending",
  },
];

const CODE_SNIPPET = `import { Stepper, type StepperStep } from "@/ui/Stepper";

const steps: StepperStep[] = [
  { id: "account", title: "Account", description: "Profile & credentials" },
  { id: "workspace", title: "Workspace", description: "Slug & region" },
  { id: "billing", title: "Billing", optional: true },
  { id: "review", title: "Review", description: "Confirm launch" },
];

// Horizontal stepper (default) with progress header
<Stepper
  steps={steps}
  currentStep={currentStep}
  onStepClick={setCurrentStep}
  showProgressHeader
  headerTitle="Onboarding"
/>

// Explicit pipeline statuses + inline metadata
const pipelineSteps: StepperStep[] = [
  { id: "build", title: "Build", status: "completed", meta: "1.4s" },
  { id: "test", title: "Test", status: "in_progress", meta: "68%" },
  { id: "audit", title: "Audit", status: "error", meta: "Retry" },
  { id: "ship", title: "Ship", status: "pending" },
];

<Stepper
  steps={pipelineSteps}
  currentStep={1}
  orientation="vertical"
  onStepClick={setCurrentStep}
/>`;

const COPY_PASTE_SNIPPET = UI_TEMPLATES.Stepper ?? "";

const PROPS_ROWS = [
  { prop: "steps", type: "StepperStep[]", default: "—", description: "Ordered step descriptors ({ id, title, description?, icon?, optional?, status?, meta? })." },
  { prop: "step.status", type: '"completed" | "in_progress" | "pending" | "error"', default: "derived", description: "Optional explicit status override per step (falls back to currentStep index when omitted)." },
  { prop: "step.meta", type: "ReactNode", default: "—", description: "Optional inline metadata pill (duration, score, count) rendered beside the title." },
  { prop: "currentStep", type: "number", default: "—", description: "Zero-based index of the active step." },
  { prop: "onStepClick", type: "(stepIndex: number) => void", default: "—", description: "Makes steps interactive when provided. Completed steps are clickable by default." },
  { prop: "orientation", type: '"horizontal" | "vertical"', default: '"horizontal"', description: "Lays steps out horizontally by default or stacks them vertically with active card highlight." },
  { prop: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Controls indicator circle size, spacing, and typography." },
  { prop: "allowClickUpcoming", type: "boolean", default: "false", description: "Unlocks upcoming steps for free navigation (ideal for edit flows)." },
  { prop: "showProgressHeader", type: "boolean", default: "false", description: "Renders a summary card with Step X of Y, completion percentage badge, and progress bar." },
  { prop: "headerTitle", type: "string", default: '"Progress"', description: "Eyebrow heading inside the progress header." },
  { prop: "className", type: "string", default: "—", description: "Additional classes merged into the root container." },
];

function ThemedStepperPreview({ dark }: { dark: boolean }) {
  return (
    <div
      className={cn(
        "rounded-xl border p-5",
        dark
          ? "border-[#1f2937] bg-[#0d1117] text-white"
          : "border-slate-200 bg-white text-slate-900",
      )}
    >
      <div className="flex w-full items-start">
        {/* Step 1: Completed */}
        <div className="flex flex-1 items-start">
          <div className="flex flex-col items-center text-center">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
              <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M3.5 8.5L6.5 11.5L12.5 4.5" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <p className="mt-2 text-xs font-semibold">Stack</p>
            <p className={cn("text-[11px]", dark ? "text-slate-400" : "text-slate-500")}>Done</p>
          </div>
          <div className="mx-2 mt-3.5 h-0.5 flex-1 rounded-full bg-emerald-500" />
        </div>

        {/* Step 2: Current */}
        <div className="flex flex-1 items-start">
          <div className="flex flex-col items-center text-center">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-white ring-4 ring-primary/15">
              2
            </span>
            <p className="mt-2 text-xs font-semibold text-primary">Tokens</p>
            <p className={cn("text-[11px]", dark ? "text-slate-400" : "text-slate-500")}>Active</p>
          </div>
          <div className={cn("mx-2 mt-3.5 h-0.5 flex-1 rounded-full", dark ? "bg-[#1f2937]" : "bg-slate-200")} />
        </div>

        {/* Step 3: Upcoming */}
        <div className="flex shrink-0 flex-col items-center text-center opacity-70">
          <span
            className={cn(
              "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-bold",
              dark
                ? "border-[#1f2937] bg-[#161b22] text-slate-400"
                : "border-slate-200 bg-slate-50 text-slate-500",
            )}
          >
            3
          </span>
          <p className={cn("mt-2 text-xs font-medium", dark ? "text-slate-400" : "text-slate-500")}>
            Ship
          </p>
        </div>
      </div>
    </div>
  );
}

export default function StepperDocPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [orientation, setOrientation] = useState<StepperOrientation>("horizontal");
  const [size, setSize] = useState<StepperSize>("md");
  const [showProgressHeader, setShowProgressHeader] = useState(true);
  const [allowClickUpcoming, setAllowClickUpcoming] = useState(false);
  const [pipelineMode, setPipelineMode] = useState(false);

  return (
    <DocsPageLayout tocItems={TOC_ITEMS}>
      <div className="max-w-4xl">
        <nav className="mb-8 flex items-center gap-2 text-sm font-medium text-slate-500">
          <span className="cursor-pointer transition-colors hover:text-primary">Components</span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="cursor-pointer transition-colors hover:text-primary">Navigation</span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="text-slate-900 dark:text-white">Stepper</span>
        </nav>

        <div className="mb-12">
          <h1 className="mb-4 text-4xl font-black tracking-tight text-slate-900 dark:text-white md:text-5xl">
            Stepper
          </h1>
          <p className="text-lg leading-relaxed text-slate-600 dark:text-slate-400">
            Multi-step wizard progress indicator supporting vertical sidebar and horizontal layouts,
            completed step navigation, edit-mode free jumping, and an optional summary progress
            header.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {["Accessible", "Vertical & Horizontal", "Progress Header", "Dark Mode", "3 Sizes"].map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 dark:border-[#1f2937] dark:bg-[#161b22] dark:text-slate-400"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <CliInstallBlock name="stepper" />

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
              <ThemedStepperPreview dark={false} />
            </div>
            <div>
              <div className="mb-3 flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-indigo-500 shadow-xs shadow-indigo-400" />
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Dark</span>
              </div>
              <ThemedStepperPreview dark />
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
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Orientation
                </span>
                <div className="flex gap-1.5">
                  {ORIENTATIONS.map((entry) => (
                    <button
                      key={entry}
                      type="button"
                      onClick={() => setOrientation(entry)}
                      className={cn(
                        "rounded-lg px-3 py-1 text-xs font-semibold transition-all",
                        orientation === entry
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
                onClick={() => setShowProgressHeader((prev) => !prev)}
                className={cn(
                  "rounded-lg px-3 py-1 text-xs font-semibold transition-all",
                  showProgressHeader
                    ? "bg-primary text-white"
                    : "bg-slate-100 text-slate-600 dark:bg-[#1f2937] dark:text-slate-400",
                )}
              >
                Progress header
              </button>

              <button
                type="button"
                onClick={() => setAllowClickUpcoming((prev) => !prev)}
                className={cn(
                  "rounded-lg px-3 py-1 text-xs font-semibold transition-all",
                  allowClickUpcoming
                    ? "bg-primary text-white"
                    : "bg-slate-100 text-slate-600 dark:bg-[#1f2937] dark:text-slate-400",
                )}
              >
                Allow upcoming clicks
              </button>

              <button
                type="button"
                onClick={() => setPipelineMode((prev) => !prev)}
                className={cn(
                  "rounded-lg px-3 py-1 text-xs font-semibold transition-all",
                  pipelineMode
                    ? "bg-primary text-white"
                    : "bg-slate-100 text-slate-600 dark:bg-[#1f2937] dark:text-slate-400",
                )}
              >
                Status &amp; Meta mode
              </button>
            </div>

            <div className={cn(orientation === "vertical" ? "max-w-sm" : "w-full")}>
              <Stepper
                steps={pipelineMode ? PIPELINE_DEMO_STEPS : DEMO_STEPS}
                currentStep={currentStep}
                onStepClick={setCurrentStep}
                orientation={orientation}
                size={size}
                showProgressHeader={showProgressHeader}
                allowClickUpcoming={allowClickUpcoming}
                headerTitle={pipelineMode ? "Pipeline Run" : "Project Setup"}
              />
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 pt-4 dark:border-[#1f2937]">
              <Button
                size="sm"
                variant="outline"
                disabled={currentStep === 0}
                onClick={() => setCurrentStep((prev) => Math.max(0, prev - 1))}
              >
                Previous Step
              </Button>
              <Button
                size="sm"
                disabled={currentStep === DEMO_STEPS.length - 1}
                onClick={() =>
                  setCurrentStep((prev) => Math.min(DEMO_STEPS.length - 1, prev + 1))
                }
              >
                Next Step
              </Button>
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
          <CodeBlock filename="src/ui/Stepper.tsx" copyText={CODE_SNIPPET}>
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
          <CodeBlock filename="Stepper.tsx" copyText={COPY_PASTE_SNIPPET}>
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
