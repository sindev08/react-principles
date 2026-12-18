"use client";

import { useState } from "react";
import { DocsPageLayout, CliInstallBlock } from "@/features/docs/components";
import { getStorybookComponentUrl } from "@/features/docs/lib/storybook";
import { CodeBlock as DocsCodeBlock } from "@/features/cookbook/components/CodeBlock";
import { UI_TEMPLATES } from "@/lib/ui-templates.generated";
import { cn } from "@/shared/utils/cn";
import {
  CodeBlock,
  type CodeBlockLanguage,
  type CodeBlockSize,
} from "@/ui/CodeBlock";

const TOC_ITEMS = [
  { label: "Theme Preview", href: "#comparison" },
  { label: "Live Demo", href: "#demo" },
  { label: "Code Snippet", href: "#snippet" },
  { label: "Copy-Paste", href: "#copy-paste" },
  { label: "Props", href: "#props" },
];

const STORYBOOK_HREF = getStorybookComponentUrl("codeblock");
const SIZES: CodeBlockSize[] = ["sm", "md", "lg"];
const LANGUAGES: CodeBlockLanguage[] = ["tsx", "json", "bash"];

const DEFAULT_SAMPLE = {
  filename: "src/components/Counter.tsx",
  code: `import { useState } from "react";
import { Button } from "@/ui/Button";

export function Counter({ initial = 0 }: { initial?: number }) {
  const [count, setCount] = useState(initial);

  // Increment safely
  return (
    <div className="flex items-center gap-3">
      <span className="font-mono text-sm">{count}</span>
      <Button size="sm" onClick={() => setCount((c) => c + 1)}>
        Increment
      </Button>
    </div>
  );
}`,
};

const SAMPLE_BY_LANG: Record<string, { filename: string; code: string }> = {
  tsx: DEFAULT_SAMPLE,
  json: {
    filename: "components.json",
    code: `{
  "framework": "nextjs",
  "typescript": true,
  "tailwind": {
    "version": 4,
    "darkMode": "class"
  },
  "aliases": {
    "ui": "@/ui",
    "utils": "@/shared/utils/cn"
  }
}`,
  },
  bash: {
    filename: "terminal",
    code: `# Install React Principles UI components
npx react-principles add code-block
pnpm typecheck && pnpm test`,
  },
};

const CODE_SNIPPET = `import { CodeBlock } from "@/ui/CodeBlock";

<CodeBlock
  filename="src/ui/Button.tsx"
  language="tsx"
  showLineNumbers
  highlightLines={[4, 5]}
  maxLines={12}
  collapsible
  code={sourceCode}
/>`;

const COPY_PASTE_SNIPPET = UI_TEMPLATES.CodeBlock ?? "";

const PROPS_ROWS = [
  { prop: "code", type: "string", default: "—", description: "Source code string to tokenize and render (also supports string children)." },
  { prop: "language", type: '"typescript" | "tsx" | "javascript" | "jsx" | "json" | "bash" | "css" | "text" | string', default: '"typescript"', description: "Language used for tokenization rules and header badge." },
  { prop: "filename", type: "string", default: "—", description: "Optional filename displayed in the header bar." },
  { prop: "showLineNumbers", type: "boolean", default: "false", description: "Renders a gutter with 1-based line numbers." },
  { prop: "highlightLines", type: "number[]", default: "—", description: "1-based line numbers highlighted with a primary accent bar." },
  { prop: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Controls font size, line height, and header/gutter spacing." },
  { prop: "maxLines", type: "number", default: "—", description: "Maximum visible lines before collapsing with a Show more toggle." },
  { prop: "collapsible", type: "boolean", default: "false", description: "Enables line collapsing (defaults to 15 lines when maxLines is omitted)." },
  { prop: "showCopyButton", type: "boolean", default: "true", description: "Shows a clipboard copy button with Copied feedback." },
  { prop: "copyText", type: "string", default: "code", description: "Optional override string written to the clipboard." },
  { prop: "className", type: "string", default: "—", description: "Additional classes merged into the outer container." },
];

function ThemedCodeBlockPreview({ dark }: { dark: boolean }) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border",
        dark
          ? "border-[#1f2937] bg-[#0d1117] text-slate-100"
          : "border-slate-200 bg-slate-50 text-slate-900",
      )}
    >
      <div
        className={cn(
          "flex items-center justify-between border-b px-4 py-2 text-xs",
          dark
            ? "border-[#1f2937] bg-[#161b22] text-slate-300"
            : "border-slate-200 bg-white text-slate-700",
        )}
      >
        <span className="font-mono font-medium">example.ts</span>
        <span
          className={cn(
            "rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase",
            dark
              ? "border-[#1f2937] bg-[#0d1117] text-slate-400"
              : "border-slate-200 bg-slate-100 text-slate-600",
          )}
        >
          ts
        </span>
      </div>
      <div className="space-y-1 py-3 font-mono text-xs">
        <div className="flex px-4">
          <span className={cn("w-6 select-none", dark ? "text-slate-600" : "text-slate-400")}>1</span>
          <span>
            <span className={dark ? "text-sky-300" : "text-sky-700"}>const</span>{" "}
            status = <span className={dark ? "text-emerald-300" : "text-emerald-700"}>&quot;ready&quot;</span>;
          </span>
        </div>
        <div className={cn("flex border-l-2 border-primary px-4", dark ? "bg-primary/15" : "bg-primary/10")}>
          <span className={cn("w-6 select-none", dark ? "text-slate-600" : "text-slate-400")}>2</span>
          <span>
            <span className={dark ? "text-sky-300" : "text-sky-700"}>export const</span>{" "}
            version = <span className={dark ? "text-amber-300" : "text-amber-700"}>4</span>;
          </span>
        </div>
      </div>
    </div>
  );
}

export default function CodeBlockDocPage() {
  const [size, setSize] = useState<CodeBlockSize>("md");
  const [language, setLanguage] = useState<CodeBlockLanguage>("tsx");
  const [showLineNumbers, setShowLineNumbers] = useState(true);
  const [collapsible, setCollapsible] = useState(false);

  const sample = SAMPLE_BY_LANG[language] ?? DEFAULT_SAMPLE;

  return (
    <DocsPageLayout tocItems={TOC_ITEMS}>
      <div className="max-w-4xl">
        <nav className="mb-8 flex items-center gap-2 text-sm font-medium text-slate-500">
          <span className="cursor-pointer transition-colors hover:text-primary">Components</span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="cursor-pointer transition-colors hover:text-primary">Data Display</span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="text-slate-900 dark:text-white">CodeBlock</span>
        </nav>

        <div className="mb-12">
          <h1 className="mb-4 text-4xl font-black tracking-tight text-slate-900 dark:text-white md:text-5xl">
            CodeBlock
          </h1>
          <p className="text-lg leading-relaxed text-slate-600 dark:text-slate-400">
            Zero-dependency syntax-highlighted code block with light and dark theme support,
            line numbers, line highlighting, clipboard copy feedback, and collapsible long snippets.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {["Accessible", "Dark Mode", "3 Sizes", "Line Numbers", "Collapsible"].map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 dark:border-[#1f2937] dark:bg-[#161b22] dark:text-slate-400"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <CliInstallBlock name="code-block" />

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
              <ThemedCodeBlockPreview dark={false} />
            </div>
            <div>
              <div className="mb-3 flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-indigo-500 shadow-xs shadow-indigo-400" />
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Dark</span>
              </div>
              <ThemedCodeBlockPreview dark />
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

          <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-xs dark:border-[#1f2937] dark:bg-[#161b22]">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Language
                </span>
                <div className="flex gap-1.5">
                  {LANGUAGES.map((entry) => (
                    <button
                      key={entry}
                      type="button"
                      onClick={() => setLanguage(entry)}
                      className={cn(
                        "rounded-lg px-3 py-1 text-xs font-semibold uppercase transition-all",
                        language === entry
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
                onClick={() => setShowLineNumbers((prev) => !prev)}
                className={cn(
                  "rounded-lg px-3 py-1 text-xs font-semibold transition-all",
                  showLineNumbers
                    ? "bg-primary text-white"
                    : "bg-slate-100 text-slate-600 dark:bg-[#1f2937] dark:text-slate-400",
                )}
              >
                Line numbers
              </button>

              <button
                type="button"
                onClick={() => setCollapsible((prev) => !prev)}
                className={cn(
                  "rounded-lg px-3 py-1 text-xs font-semibold transition-all",
                  collapsible
                    ? "bg-primary text-white"
                    : "bg-slate-100 text-slate-600 dark:bg-[#1f2937] dark:text-slate-400",
                )}
              >
                Collapsible
              </button>
            </div>

            <CodeBlock
              code={sample.code}
              filename={sample.filename}
              language={language}
              size={size}
              showLineNumbers={showLineNumbers}
              highlightLines={language === "tsx" ? [5, 11] : [2]}
              maxLines={collapsible ? 5 : undefined}
              collapsible={collapsible}
            />
          </div>
        </section>

        <section id="snippet" className="mb-16">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-primary/10 text-primary">
              <span className="text-sm font-bold">03</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Code Snippet</h2>
          </div>
          <DocsCodeBlock filename="src/ui/CodeBlock.tsx" copyText={CODE_SNIPPET}>
            {CODE_SNIPPET}
          </DocsCodeBlock>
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
          <DocsCodeBlock filename="CodeBlock.tsx" copyText={COPY_PASTE_SNIPPET}>
            {COPY_PASTE_SNIPPET}
          </DocsCodeBlock>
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
