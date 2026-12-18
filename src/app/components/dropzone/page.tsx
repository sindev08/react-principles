"use client";

import { useState } from "react";
import { DocsPageLayout, CliInstallBlock } from "@/features/docs/components";
import { getStorybookComponentUrl } from "@/features/docs/lib/storybook";
import { CodeBlock } from "@/features/cookbook/components/CodeBlock";
import { UI_TEMPLATES } from "@/lib/ui-templates.generated";
import { cn } from "@/shared/utils/cn";
import { Button } from "@/ui/Button";
import { Dropzone, type DropzoneSize } from "@/ui/Dropzone";

const TOC_ITEMS = [
  { label: "Live Demo", href: "#demo" },
  { label: "Code Snippet", href: "#snippet" },
  { label: "Copy-Paste", href: "#copy-paste" },
  { label: "Props", href: "#props" },
];

const STORYBOOK_HREF = getStorybookComponentUrl("dropzone");
const SIZES: DropzoneSize[] = ["sm", "md", "lg"];

const CODE_SNIPPET = `import { Dropzone } from "@/ui/Dropzone";

// Image upload with automatic local preview & 5MB validation
<Dropzone
  label="Social cover image"
  description="Recommended 1200x630px PNG, JPG, or WebP."
  accept="image/png,image/jpeg,image/webp"
  maxSizeBytes={5 * 1024 * 1024}
  onFilesSelect={(files) => handleUpload(files[0])}
  onRemove={() => setUploadedUrl(null)}
/>

// Document upload with progress indicator
<Dropzone
  label="Import attendees"
  accept=".csv,.pdf"
  value={selectedFiles}
  isUploading={uploading}
  progress={uploadProgress}
  onFilesSelect={setSelectedFiles}
/>`;

const COPY_PASTE_SNIPPET = UI_TEMPLATES.Dropzone ?? "";

const PROPS_ROWS = [
  { prop: "label", type: "string", default: "—", description: "Field label rendered above the dropzone." },
  { prop: "description", type: "string", default: "—", description: "Helper text shown below the dropzone when there is no error." },
  { prop: "hint", type: "string", default: "—", description: "Additional guidance note displayed beneath the control." },
  { prop: "error", type: "string", default: "—", description: "External validation error message overriding internal size/type errors." },
  { prop: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Controls vertical padding, icon dimensions, typography, and preview card height." },
  { prop: "accept", type: "string", default: "—", description: "Comma-separated MIME types or file extensions (e.g. 'image/*,.pdf')." },
  { prop: "maxSizeBytes", type: "number", default: "—", description: "Maximum allowed size per file in bytes. Oversized files trigger onError." },
  { prop: "multiple", type: "boolean", default: "false", description: "Allows selecting or dropping multiple files at once." },
  { prop: "previewUrl", type: "string | null", default: "—", description: "Controlled image preview URL. When omitted, image/* selections generate an automatic local object URL." },
  { prop: "value", type: "File[]", default: "—", description: "Controlled selected file array for displaying document names and formatted file sizes." },
  { prop: "isUploading", type: "boolean", default: "false", description: "Displays a loading spinner overlay and disables Replace/Remove actions." },
  { prop: "progress", type: "number", default: "—", description: "Optional upload progress percentage (0–100) rendered when isUploading is true." },
  { prop: "compact", type: "boolean", default: "false", description: "Switches to a denser horizontal dropzone layout and shorter image preview." },
  { prop: "disabled", type: "boolean", default: "false", description: "Disables click, keyboard, and drag-and-drop interactions." },
  { prop: "onFilesSelect", type: "(files: File[]) => void", default: "—", description: "Callback invoked with validated File objects." },
  { prop: "onRemove", type: "() => void", default: "—", description: "Callback invoked when the user clicks Remove." },
  { prop: "onError", type: "(message: string) => void", default: "—", description: "Callback invoked when a file fails accept or maxSizeBytes validation." },
  { prop: "className", type: "string", default: "—", description: "Additional classes merged into the root container." },
];

export default function DropzoneDocPage() {
  const [size, setSize] = useState<DropzoneSize>("md");
  const [compact, setCompact] = useState(false);
  const [simulatingUpload, setSimulatingUpload] = useState(false);
  const [progress, setProgress] = useState(0);
  const [lastSelectedName, setLastSelectedName] = useState<string>("");

  const triggerSimulatedUpload = () => {
    setSimulatingUpload(true);
    setProgress(20);
    setTimeout(() => setProgress(65), 500);
    setTimeout(() => setProgress(95), 1000);
    setTimeout(() => {
      setSimulatingUpload(false);
      setProgress(0);
    }, 1400);
  };

  return (
    <DocsPageLayout tocItems={TOC_ITEMS}>
      <div className="max-w-4xl">
        <nav className="mb-8 flex items-center gap-2 text-sm font-medium text-slate-500">
          <span className="cursor-pointer transition-colors hover:text-primary">Components</span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="cursor-pointer transition-colors hover:text-primary">Form</span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="text-slate-900 dark:text-white">Dropzone</span>
        </nav>

        <div className="mb-12">
          <h1 className="mb-4 text-4xl font-black tracking-tight text-slate-900 dark:text-white md:text-5xl">
            Dropzone
          </h1>
          <p className="text-lg leading-relaxed text-slate-600 dark:text-slate-400">
            Drag-and-drop and keyboard-accessible file upload surface with MIME/size validation,
            automatic local image previews with memory-safe object URL cleanup, progress overlays,
            and Replace/Remove controls.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {["Drag & Drop", "Auto Image Preview", "Size & Type Validation", "Upload Progress", "Accessible"].map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 dark:border-[#1f2937] dark:bg-[#161b22] dark:text-slate-400"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <CliInstallBlock name="dropzone" />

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

              <button
                type="button"
                onClick={() => setCompact((prev) => !prev)}
                className={cn(
                  "rounded-lg px-3 py-1 text-xs font-semibold transition-all",
                  compact
                    ? "bg-primary text-white"
                    : "bg-slate-100 text-slate-600 dark:bg-[#1f2937] dark:text-slate-400",
                )}
              >
                Compact mode
              </button>

              <Button
                size="xs"
                variant="outline"
                disabled={simulatingUpload}
                onClick={triggerSimulatedUpload}
              >
                Simulate Upload Progress
              </Button>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <Dropzone
                label="Cover Image"
                description="Drop an image to preview automatic object URL generation."
                accept="image/png,image/jpeg,image/webp"
                maxSizeBytes={5 * 1024 * 1024}
                size={size}
                compact={compact}
                isUploading={simulatingUpload}
                progress={simulatingUpload ? progress : undefined}
                onFilesSelect={(files) => {
                  setLastSelectedName(files[0]?.name ?? "");
                }}
                onRemove={() => setLastSelectedName("")}
              />

              <Dropzone
                label="Data Import (.csv, .pdf)"
                description="Non-image files display a structured document summary card."
                accept=".csv,.pdf"
                maxSizeBytes={2 * 1024 * 1024}
                size={size}
                compact={compact}
                onFilesSelect={(files) => {
                  setLastSelectedName(files[0]?.name ?? "");
                }}
                onRemove={() => setLastSelectedName("")}
              />
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              Last selected file:{" "}
              <code className="font-mono text-primary">
                {lastSelectedName || "(none)"}
              </code>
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
          <CodeBlock filename="src/ui/Dropzone.tsx" copyText={CODE_SNIPPET}>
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
          <CodeBlock filename="Dropzone.tsx" copyText={COPY_PASTE_SNIPPET}>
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
