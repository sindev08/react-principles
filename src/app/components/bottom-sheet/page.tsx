"use client";

import { useState } from "react";
import { DocsPageLayout, CliInstallBlock } from "@/features/docs/components";
import { getStorybookComponentUrl } from "@/features/docs/lib/storybook";
import { CodeBlock } from "@/features/cookbook/components/CodeBlock";
import { UI_TEMPLATES } from "@/lib/ui-templates.generated";
import { cn } from "@/shared/utils/cn";
import { BottomSheet, type BottomSheetSize } from "@/ui/BottomSheet";
import { Button } from "@/ui/Button";
import { Input } from "@/ui/Input";

const TOC_ITEMS = [
  { label: "Live Demo", href: "#demo" },
  { label: "Code Snippet", href: "#snippet" },
  { label: "Copy-Paste", href: "#copy-paste" },
  { label: "Props", href: "#props" },
];

const STORYBOOK_HREF = getStorybookComponentUrl("bottom-sheet");
const SIZES: BottomSheetSize[] = ["sm", "md", "lg", "full"];

const CODE_SNIPPET = `import { BottomSheet } from "@/ui/BottomSheet";
import { Button } from "@/ui/Button";

// Shorthand usage
<BottomSheet
  open={open}
  onOpenChange={setOpen}
  title="Deployment Region"
  description="Pick the primary edge region for production builds."
  footer={<Button onClick={() => setOpen(false)}>Save</Button>}
>
  <p>Sheet content goes here.</p>
</BottomSheet>

// Bottom-docked on desktop (optional)
<BottomSheet open={open} onOpenChange={setOpen} desktopCentered={false} size="md">
  <BottomSheet.Header>
    <BottomSheet.Title>Edit Workspace</BottomSheet.Title>
    <BottomSheet.Description>Stays anchored to the bottom on sm+ screens.</BottomSheet.Description>
  </BottomSheet.Header>
  <BottomSheet.Body>...</BottomSheet.Body>
  <BottomSheet.Footer>
    <BottomSheet.Close>Cancel</BottomSheet.Close>
    <Button onClick={() => setOpen(false)}>Confirm</Button>
  </BottomSheet.Footer>
</BottomSheet>`;

const COPY_PASTE_SNIPPET = UI_TEMPLATES.BottomSheet ?? "";

const PROPS_ROWS = [
  { prop: "open", type: "boolean", default: "—", description: "Controlled open state of the bottom sheet." },
  { prop: "onOpenChange", type: "(open: boolean) => void", default: "—", description: "Callback fired when the sheet requests to open or close." },
  { prop: "title", type: "ReactNode", default: "—", description: "Shorthand header title. Omit when composing with BottomSheet.Header." },
  { prop: "description", type: "ReactNode", default: "—", description: "Shorthand header subtitle rendered below the title." },
  { prop: "footer", type: "ReactNode", default: "—", description: "Shorthand sticky footer actions." },
  { prop: "size", type: '"sm" | "md" | "lg" | "full"', default: '"md"', description: "Controls max viewport height on mobile and max modal width when desktopCentered is enabled." },
  { prop: "desktopCentered", type: "boolean", default: "true", description: "Adapts to the user's screen: bottom sheet on mobile and centered modal dialog on sm+ viewports." },
  { prop: "showHandle", type: "boolean", default: "true", description: "Displays the mobile top drag handle indicator." },
  { prop: "showCloseButton", type: "boolean", default: "true", description: "Displays the top-right close button." },
  { prop: "closeDisabled", type: "boolean", default: "false", description: "Prevents closing via Escape key, backdrop click, or close button (e.g., while saving)." },
  { prop: "className", type: "string", default: "—", description: "Additional classes merged into the sheet panel." },
];

export default function BottomSheetDocPage() {
  const [open, setOpen] = useState(false);
  const [size, setSize] = useState<BottomSheetSize>("md");
  const [desktopCentered, setDesktopCentered] = useState(true);
  const [showHandle, setShowHandle] = useState(true);

  return (
    <DocsPageLayout tocItems={TOC_ITEMS}>
      <div className="max-w-4xl">
        <nav className="mb-8 flex items-center gap-2 text-sm font-medium text-slate-500">
          <span className="cursor-pointer transition-colors hover:text-primary">Components</span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="cursor-pointer transition-colors hover:text-primary">Overlays</span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="text-slate-900 dark:text-white">Bottom Sheet</span>
        </nav>

        <div className="mb-12">
          <h1 className="mb-4 text-4xl font-black tracking-tight text-slate-900 dark:text-white md:text-5xl">
            Bottom Sheet
          </h1>
          <p className="text-lg leading-relaxed text-slate-600 dark:text-slate-400">
            A mobile-first overlay anchored to the bottom of the viewport with safe-area padding,
            focus trapping, ref-counted body scroll locking, and an optional centered modal mode
            for desktop screens.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {["Accessible", "Dark Mode", "Safe-Area Ready", "Adaptive Modal", "Focus Trap"].map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 dark:border-[#1f2937] dark:bg-[#161b22] dark:text-slate-400"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <CliInstallBlock name="bottom-sheet" />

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

              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Behavior
                </span>
                <button
                  type="button"
                  onClick={() => setDesktopCentered((prev) => !prev)}
                  className={cn(
                    "rounded-lg px-3 py-1 text-xs font-semibold transition-all",
                    desktopCentered
                      ? "bg-primary text-white"
                      : "bg-slate-100 text-slate-600 dark:bg-[#1f2937] dark:text-slate-400",
                  )}
                >
                  Desktop centered
                </button>
                <button
                  type="button"
                  onClick={() => setShowHandle((prev) => !prev)}
                  className={cn(
                    "rounded-lg px-3 py-1 text-xs font-semibold transition-all",
                    showHandle
                      ? "bg-primary text-white"
                      : "bg-slate-100 text-slate-600 dark:bg-[#1f2937] dark:text-slate-400",
                  )}
                >
                  Drag handle
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Button onClick={() => setOpen(true)}>Open Bottom Sheet</Button>
            </div>

            <BottomSheet
              open={open}
              onOpenChange={setOpen}
              size={size}
              desktopCentered={desktopCentered}
              showHandle={showHandle}
            >
              <BottomSheet.Header>
                <BottomSheet.Title>Deploy Preview Environment</BottomSheet.Title>
                <BottomSheet.Description>
                  Configure branch target and environment variables before launching.
                </BottomSheet.Description>
              </BottomSheet.Header>
              <BottomSheet.Body className="space-y-4">
                <Input label="Branch" defaultValue="feat/ui-primitives" />
                <Input label="Region" defaultValue="sin1 (Singapore)" />
              </BottomSheet.Body>
              <BottomSheet.Footer>
                <BottomSheet.Close>Cancel</BottomSheet.Close>
                <Button onClick={() => setOpen(false)}>Deploy Now</Button>
              </BottomSheet.Footer>
            </BottomSheet>
          </div>
        </section>

        <section id="snippet" className="mb-16">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-primary/10 text-primary">
              <span className="text-sm font-bold">02</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Code Snippet</h2>
          </div>
          <CodeBlock filename="src/ui/BottomSheet.tsx" copyText={CODE_SNIPPET}>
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
          <CodeBlock filename="BottomSheet.tsx" copyText={COPY_PASTE_SNIPPET}>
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
