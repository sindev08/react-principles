"use client";

import { useState } from "react";
import { DocsPageLayout, CliInstallBlock } from "@/features/docs/components";
import { getStorybookComponentUrl } from "@/features/docs/lib/storybook";
import { CodeBlock } from "@/features/cookbook/components/CodeBlock";
import { UI_TEMPLATES } from "@/lib/ui-templates.generated";
import { cn } from "@/shared/utils/cn";
import {
  Filmstrip,
  type FilmstripAspectRatio,
  type FilmstripItem,
  type FilmstripOrientation,
  type FilmstripSize,
} from "@/ui/Filmstrip";

const TOC_ITEMS = [
  { label: "Theme Preview", href: "#comparison" },
  { label: "Live Demo", href: "#demo" },
  { label: "Code Snippet", href: "#snippet" },
  { label: "Copy-Paste", href: "#copy-paste" },
  { label: "Props", href: "#props" },
];

const STORYBOOK_HREF = getStorybookComponentUrl("filmstrip");
const ORIENTATIONS: FilmstripOrientation[] = ["horizontal", "vertical"];
const ASPECTS: FilmstripAspectRatio[] = ["16/9", "9/16", "1/1", "4/5"];
const SIZES: FilmstripSize[] = ["sm", "md", "lg"];

function makeThumbSvg(title: string, fromHex: string, toHex: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200">
    <defs>
      <linearGradient id="fs" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${fromHex}" />
        <stop offset="100%" stop-color="${toHex}" />
      </linearGradient>
    </defs>
    <rect width="320" height="200" fill="url(#fs)" />
    <text x="20" y="108" fill="#ffffff" font-family="system-ui, sans-serif" font-size="22" font-weight="700">${title}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const INITIAL_ITEMS: FilmstripItem[] = [
  { id: "hook", label: "Hook Intro", badge: "00:00", thumbnail: makeThumbSvg("01 Hook", "#312e81", "#4f46e5") },
  { id: "setup", label: "Context", badge: "00:05", thumbnail: makeThumbSvg("02 Setup", "#0f172a", "#0284c7") },
  { id: "demo", label: "Walkthrough", badge: "00:11", thumbnail: makeThumbSvg("03 Demo", "#064e3b", "#0d9488") },
  { id: "cta", label: "Summary", badge: "00:18", thumbnail: makeThumbSvg("04 Summary", "#4c1d95", "#9333ea") },
];

const CODE_SNIPPET = `import { Filmstrip } from "@/ui/Filmstrip";

<Filmstrip
  items={slides}
  activeId={activeId}
  onSelect={setActiveId}
  onReorder={(from, to) => reorderSlides(from, to)}
  onAdd={handleAddSlide}
  onRemove={handleRemoveSlide}
  aspectRatio="16/9"
  orientation="horizontal"
/>`;

const COPY_PASTE_SNIPPET = UI_TEMPLATES.Filmstrip ?? "";

const PROPS_ROWS = [
  { prop: "items", type: "FilmstripItem[]", default: "—", description: "Ordered items ({ id, label?, thumbnail?, badge?, disabled? })." },
  { prop: "activeId", type: "string", default: "—", description: "Controlled active item ID." },
  { prop: "defaultActiveId", type: "string", default: "first enabled", description: "Initial active item ID when uncontrolled." },
  { prop: "onSelect", type: "(id: string) => void", default: "—", description: "Fired when an item is clicked or navigated via keyboard." },
  { prop: "onReorder", type: "(fromIndex: number, toIndex: number) => void", default: "—", description: "Enables HTML5 drag-and-drop reordering between tiles." },
  { prop: "onAdd", type: "() => void", default: "—", description: "Renders a trailing + Add tile button when provided." },
  { prop: "onRemove", type: "(id: string) => void", default: "—", description: "Renders a hover/focus remove button on each enabled tile." },
  { prop: "aspectRatio", type: '"16/9" | "9/16" | "1/1" | "4/5"', default: '"16/9"', description: "Aspect ratio applied to each thumbnail frame." },
  { prop: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Controls tile width across horizontal and vertical orientations." },
  { prop: "orientation", type: '"horizontal" | "vertical"', default: '"horizontal"', description: "Switches layout direction and arrow key axis." },
  { prop: "className", type: "string", default: "—", description: "Additional classes merged into the listbox container." },
];

function ThemedFilmstripPreview({ dark }: { dark: boolean }) {
  return (
    <div
      className={cn(
        "rounded-xl border p-4",
        dark
          ? "border-[#1f2937] bg-[#0d1117] text-white"
          : "border-slate-200 bg-slate-50 text-slate-900",
      )}
    >
      <div className="flex gap-2.5 overflow-hidden">
        {INITIAL_ITEMS.slice(0, 3).map((item, idx) => {
          const active = idx === 0;
          return (
            <div
              key={item.id}
              className={cn(
                "w-28 shrink-0 overflow-hidden rounded-lg border",
                active
                  ? "border-primary ring-2 ring-primary"
                  : dark
                    ? "border-[#1f2937]"
                    : "border-slate-200",
                dark ? "bg-[#161b22]" : "bg-white",
              )}
            >
              <img
                src={typeof item.thumbnail === "string" ? item.thumbnail : ""}
                alt={item.label ?? ""}
                className="aspect-video w-full object-cover"
              />
              <div className="px-2 py-1 text-[11px] font-medium">{item.label}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function FilmstripDocPage() {
  const [items, setItems] = useState<FilmstripItem[]>(INITIAL_ITEMS);
  const [activeId, setActiveId] = useState("hook");
  const [orientation, setOrientation] = useState<FilmstripOrientation>("horizontal");
  const [aspectRatio, setAspectRatio] = useState<FilmstripAspectRatio>("16/9");
  const [size, setSize] = useState<FilmstripSize>("md");

  const handleReorder = (fromIndex: number, toIndex: number) => {
    setItems((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      if (moved) next.splice(toIndex, 0, moved);
      return next;
    });
  };

  const handleAdd = () => {
    const nextIdx = items.length + 1;
    const id = `scene-${Date.now()}`;
    setItems((prev) => [
      ...prev,
      {
        id,
        label: `Scene ${nextIdx}`,
        badge: `00:${String(nextIdx * 5).padStart(2, "0")}`,
        thumbnail: makeThumbSvg(`0${nextIdx} Scene`, "#1e293b", "#475569"),
      },
    ]);
    setActiveId(id);
  };

  const handleRemove = (id: string) => {
    setItems((prev) => {
      const filtered = prev.filter((item) => item.id !== id);
      if (activeId === id && filtered[0]) {
        setActiveId(filtered[0].id);
      }
      return filtered;
    });
  };

  return (
    <DocsPageLayout tocItems={TOC_ITEMS}>
      <div className="max-w-4xl">
        <nav className="mb-8 flex items-center gap-2 text-sm font-medium text-slate-500">
          <span className="cursor-pointer transition-colors hover:text-primary">Components</span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="cursor-pointer transition-colors hover:text-primary">Media</span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="text-slate-900 dark:text-white">Filmstrip</span>
        </nav>

        <div className="mb-12">
          <h1 className="mb-4 text-4xl font-black tracking-tight text-slate-900 dark:text-white md:text-5xl">
            Filmstrip
          </h1>
          <p className="text-lg leading-relaxed text-slate-600 dark:text-slate-400">
            Selectable and drag-reorderable thumbnail strip for slides, video scenes, and frame
            sequences with keyboard arrow navigation and add/remove actions.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {["Accessible", "Dark Mode", "3 Sizes", "Keyboard Nav", "Drag Reorder"].map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 dark:border-[#1f2937] dark:bg-[#161b22] dark:text-slate-400"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <CliInstallBlock name="filmstrip" />

        {/* 01 Theme Preview */}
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
              <ThemedFilmstripPreview dark={false} />
            </div>
            <div>
              <div className="mb-3 flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-indigo-500 shadow-xs shadow-indigo-400" />
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Dark</span>
              </div>
              <ThemedFilmstripPreview dark />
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
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FF4785] opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#FF4785]" />
            </span>
            <p className="flex-1 text-xs text-slate-500 dark:text-slate-400">
              Explore horizontal and vertical strip variations in Storybook.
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
                  Aspect
                </span>
                <div className="flex gap-1.5">
                  {ASPECTS.map((entry) => (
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
            </div>

            <Filmstrip
              items={items}
              activeId={activeId}
              onSelect={setActiveId}
              onReorder={handleReorder}
              onAdd={handleAdd}
              onRemove={items.length > 1 ? handleRemove : undefined}
              orientation={orientation}
              aspectRatio={aspectRatio}
              size={size}
            />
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
          <CodeBlock filename="src/ui/Filmstrip.tsx" copyText={CODE_SNIPPET}>
            {CODE_SNIPPET}
          </CodeBlock>
        </section>

        {/* 04 Copy-Paste */}
        <section id="copy-paste" className="mb-16">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-primary/10 text-primary">
              <span className="text-sm font-bold">04</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              Copy-Paste (Single File)
            </h2>
          </div>
          <CodeBlock filename="Filmstrip.tsx" copyText={COPY_PASTE_SNIPPET}>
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
