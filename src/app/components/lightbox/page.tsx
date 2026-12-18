"use client";

import { useState } from "react";
import { DocsPageLayout, CliInstallBlock } from "@/features/docs/components";
import { getStorybookComponentUrl } from "@/features/docs/lib/storybook";
import { CodeBlock } from "@/features/cookbook/components/CodeBlock";
import { UI_TEMPLATES } from "@/lib/ui-templates.generated";
import { cn } from "@/shared/utils/cn";
import { Button } from "@/ui/Button";
import { Lightbox, type LightboxImage, type LightboxSize } from "@/ui/Lightbox";

// ─── Constants ────────────────────────────────────────────────────────────────

const TOC_ITEMS = [
  { label: "Live Demo", href: "#demo" },
  { label: "Code Snippet", href: "#snippet" },
  { label: "Copy-Paste", href: "#copy-paste" },
  { label: "Props", href: "#props" },
];

const STORYBOOK_HREF = getStorybookComponentUrl("lightbox");
const SIZES: LightboxSize[] = ["sm", "md", "lg", "full"];

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function buildSvgSlide(
  badge: string,
  heading: string,
  caption: string,
  fromHex: string,
  toHex: string,
): string {
  const safeBadge = escapeXml(badge);
  const safeHeading = escapeXml(heading);
  const safeCaption = escapeXml(caption);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${fromHex}" />
        <stop offset="100%" stop-color="${toHex}" />
      </linearGradient>
    </defs>
    <rect width="1200" height="800" rx="32" fill="url(#bg)" />
    <circle cx="1020" cy="170" r="240" fill="rgba(255,255,255,0.08)" />
    <circle cx="190" cy="650" r="280" fill="rgba(255,255,255,0.06)" />
    <rect x="80" y="80" width="1040" height="640" rx="24" fill="rgba(15,23,42,0.22)" stroke="rgba(255,255,255,0.22)" stroke-width="2" />
    <rect x="130" y="140" width="180" height="42" rx="21" fill="rgba(255,255,255,0.16)" />
    <text x="220" y="168" text-anchor="middle" fill="#ffffff" font-family="ui-monospace, monospace" font-size="18" font-weight="700">${safeBadge}</text>
    <text x="130" y="380" fill="#ffffff" font-family="system-ui, sans-serif" font-size="56" font-weight="800">${safeHeading}</text>
    <text x="130" y="445" fill="rgba(255,255,255,0.82)" font-family="system-ui, sans-serif" font-size="28">${safeCaption}</text>
    <g stroke="rgba(255,255,255,0.24)" stroke-width="2" fill="none">
      <rect x="130" y="520" width="260" height="110" rx="16" />
      <rect x="420" y="520" width="260" height="110" rx="16" />
      <rect x="710" y="520" width="260" height="110" rx="16" />
    </g>
    <g fill="#ffffff" font-family="ui-monospace, monospace" font-size="18">
      <text x="160" y="582">ZOOM: 50% - 300%</text>
      <text x="450" y="582">ROTATE: 90 DEG</text>
      <text x="740" y="582">KEYS: + - R 0</text>
    </g>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const GALLERY_SLIDES: LightboxImage[] = [
  {
    src: buildSvgSlide(
      "SLIDE 01",
      "Feature-Sliced Architecture",
      "Vertical feature boundaries with shared UI primitives",
      "#312e81",
      "#4f46e5",
    ),
    alt: "Feature-sliced architecture slide",
    title: "Feature-Sliced Architecture",
    description: "Vertical feature modules paired with self-contained UI primitives.",
  },
  {
    src: buildSvgSlide(
      "SLIDE 02",
      "Server vs Client State",
      "TanStack Query cache + minimal Zustand UI stores",
      "#0f172a",
      "#0284c7",
    ),
    alt: "Server vs client state slide",
    title: "Server vs Client State",
    description: "Keep async cache in React Query and ephemeral UI state in Zustand.",
  },
  {
    src: buildSvgSlide(
      "SLIDE 03",
      "Schema-Driven Validation",
      "Zod schemas composed with React Hook Form resolvers",
      "#064e3b",
      "#0d9488",
    ),
    alt: "Schema validation slide",
    title: "Schema-Driven Validation",
    description: "Single source of truth for runtime validation and static TypeScript types.",
  },
  {
    src: buildSvgSlide(
      "SLIDE 04",
      "Overlay UX Discipline",
      "Ref-counted scroll locks & frozen exit snapshots",
      "#4c1d95",
      "#be185d",
    ),
    alt: "Overlay UX slide",
    title: "Overlay UX Discipline",
    description: "Zero scroll leaks and zero content flicker across nested portals.",
  },
];

const CODE_SNIPPET = `import { Lightbox } from "@/ui/Lightbox";

// 1. Single image inspection (e.g., attachment or receipt verification)
<Lightbox
  open={Boolean(selectedAsset)}
  onClose={() => setSelectedAsset(null)}
  src={selectedAsset?.url}
  alt={selectedAsset?.alt}
  title={selectedAsset?.title}
  description={selectedAsset?.uploadedAt}
  showDownload
  footer={
    <div className="flex items-center justify-end gap-2">
      <Button size="sm" onClick={handleApprove}>Approve</Button>
    </div>
  }
/>

// 2. Multi-image gallery with controlled or uncontrolled index
<Lightbox
  open={galleryOpen}
  onClose={() => setGalleryOpen(false)}
  images={slides}
  currentIndex={activeIndex}
  onIndexChange={setActiveIndex}
/>`;

const COPY_PASTE_SNIPPET = UI_TEMPLATES.Lightbox ?? "";

const PROPS_ROWS = [
  { prop: "open", type: "boolean", default: "—", description: "Controls lightbox visibility." },
  { prop: "onClose", type: "() => void", default: "—", description: "Called on Escape, backdrop click, or the × toolbar button." },
  { prop: "src", type: "string", default: "—", description: "Image URL for single-image usage (ignored when images array is non-empty)." },
  { prop: "alt", type: "string", default: "—", description: "Accessible alt text for single-image usage." },
  { prop: "title", type: "string", default: "—", description: "Toolbar heading (falls back from active gallery item title)." },
  { prop: "description", type: "string", default: "—", description: "Toolbar subtitle rendered below the title." },
  { prop: "images", type: "LightboxImage[]", default: "—", description: "Array of { src, alt?, title?, description? } items enabling gallery mode." },
  { prop: "currentIndex", type: "number", default: "—", description: "Controlled active slide index in gallery mode." },
  { prop: "defaultIndex", type: "number", default: "0", description: "Initial slide index when gallery index is uncontrolled." },
  { prop: "onIndexChange", type: "(index: number) => void", default: "—", description: "Called whenever the user navigates to another gallery image." },
  { prop: "size", type: '"sm" | "md" | "lg" | "full"', default: '"lg"', description: "Controls the maximum viewport stage width and height of the displayed image." },
  { prop: "showDownload", type: "boolean", default: "false", description: "Displays a direct download anchor button in the top toolbar." },
  { prop: "showExternalLink", type: "boolean", default: "true", description: "Displays an anchor button to open the image in a new browser tab." },
  { prop: "closeDisabled", type: "boolean", default: "false", description: "Blocks Escape, backdrop click, and the × button while an action is running." },
  { prop: "footer", type: "ReactNode", default: "—", description: "Optional sticky glass footer bar for metadata or review actions." },
  { prop: "className", type: "string", default: "—", description: "Additional classes merged into the root portal container." },
];

const SHORTCUTS = [
  { keys: "+ / =", action: "Zoom in (up to 300%)" },
  { keys: "-", action: "Zoom out (down to 50%)" },
  { keys: "R", action: "Rotate 90° clockwise" },
  { keys: "0", action: "Reset zoom & rotation" },
  { keys: "← / →", action: "Previous / next image" },
  { keys: "Double-click", action: "Toggle 100% / 200% zoom" },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function LightboxDocPage() {
  const [singleOpen, setSingleOpen] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [size, setSize] = useState<LightboxSize>("lg");
  const [showFooter, setShowFooter] = useState(true);
  const [showDownload, setShowDownload] = useState(true);

  const singleItem = GALLERY_SLIDES[0];

  return (
    <DocsPageLayout tocItems={TOC_ITEMS}>
      <div className="max-w-4xl">
        {/* Breadcrumb */}
        <nav className="mb-8 flex items-center gap-2 text-sm font-medium text-slate-500">
          <span className="cursor-pointer transition-colors hover:text-primary">Components</span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="cursor-pointer transition-colors hover:text-primary">Overlays</span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="text-slate-900 dark:text-white">Lightbox</span>
        </nav>

        {/* Header */}
        <div className="mb-12">
          <h1 className="mb-4 text-4xl font-black tracking-tight text-slate-900 dark:text-white md:text-5xl">
            Lightbox
          </h1>
          <p className="text-lg leading-relaxed text-slate-600 dark:text-slate-400">
            A fullscreen portaled image viewer with smooth zoom (50%–300%), 90° rotation, keyboard
            shortcuts, multi-image gallery navigation, ref-counted body scroll lock, and frozen
            exit snapshots.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {[
              "Accessible",
              "Portal",
              "Zoom & Rotate",
              "Multi-Image Gallery",
              "Keyboard Shortcuts",
              "Scroll-Lock Safe",
            ].map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 dark:border-[#1f2937] dark:bg-[#161b22] dark:text-slate-400"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <CliInstallBlock name="lightbox" />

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
              Explore all variants and interactive states in Storybook.
            </p>
            <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-[#FF4785]">
              Open Storybook
              <span className="material-symbols-outlined text-[13px]">open_in_new</span>
            </span>
          </a>

          <div className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-xs dark:border-[#1f2937] dark:bg-[#161b22]">
            {/* Option toggles */}
            <div className="flex flex-wrap items-center justify-between gap-3">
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

                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Options
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowFooter((prev) => !prev)}
                    className={cn(
                      "rounded-lg px-3 py-1 text-xs font-semibold transition-all",
                      showFooter
                        ? "bg-primary text-white"
                        : "bg-slate-100 text-slate-600 dark:bg-[#1f2937] dark:text-slate-400",
                    )}
                  >
                    Footer Slot
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowDownload((prev) => !prev)}
                    className={cn(
                      "rounded-lg px-3 py-1 text-xs font-semibold transition-all",
                      showDownload
                        ? "bg-primary text-white"
                        : "bg-slate-100 text-slate-600 dark:bg-[#1f2937] dark:text-slate-400",
                    )}
                  >
                    Download Button
                  </button>
                </div>
              </div>

              <Button size="sm" variant="outline" onClick={() => setSingleOpen(true)}>
                Open Single-Image Mode
              </Button>
            </div>

            {/* Gallery Thumbnails */}
            <div>
              <p className="mb-3 text-xs font-medium text-slate-500 dark:text-slate-400">
                Click any slide below to launch the 4-image gallery Lightbox at that index:
              </p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {GALLERY_SLIDES.map((slide, idx) => (
                  <button
                    key={slide.title}
                    type="button"
                    onClick={() => {
                      setActiveIndex(idx);
                      setGalleryOpen(true);
                    }}
                    className="group relative overflow-hidden rounded-xl border border-slate-200 bg-slate-900 text-left transition-all hover:-translate-y-0.5 hover:border-primary hover:shadow-md dark:border-[#1f2937]"
                  >
                    <img
                      src={slide.src}
                      alt={slide.alt ?? ""}
                      className="aspect-[3/2] w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="bg-white p-2.5 dark:bg-[#0d1117]">
                      <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                        {slide.title}
                      </p>
                      <p className="mt-0.5 font-mono text-[10px] text-slate-400">
                        Slide {idx + 1} of {GALLERY_SLIDES.length}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Keyboard shortcuts reference */}
            <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-100 bg-slate-50 p-3.5 sm:grid-cols-3 dark:border-[#1f2937] dark:bg-[#0d1117]">
              {SHORTCUTS.map((item) => (
                <div key={item.keys} className="flex items-center gap-2 text-xs">
                  <kbd className="shrink-0 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700 dark:border-[#1f2937] dark:bg-[#161b22] dark:text-slate-200">
                    {item.keys}
                  </kbd>
                  <span className="truncate text-slate-500 dark:text-slate-400">{item.action}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Single-Image Lightbox */}
          <Lightbox
            open={singleOpen}
            onClose={() => setSingleOpen(false)}
            src={singleItem?.src}
            alt={singleItem?.alt}
            title="Single-Image Inspection"
            description="Standalone attachment preview with zoom, 90° rotation, and optional footer."
            size={size}
            showDownload={showDownload}
            footer={
              showFooter ? (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-slate-300">
                    Double-click the image to toggle 200% zoom.
                  </span>
                  <Button size="sm" onClick={() => setSingleOpen(false)}>
                    Done Inspecting
                  </Button>
                </div>
              ) : undefined
            }
          />

          {/* Multi-Image Gallery Lightbox */}
          <Lightbox
            open={galleryOpen}
            onClose={() => setGalleryOpen(false)}
            images={GALLERY_SLIDES}
            currentIndex={activeIndex}
            onIndexChange={setActiveIndex}
            size={size}
            showDownload={showDownload}
            footer={
              showFooter ? (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-slate-300">
                    Use ← / → arrow keys to cycle slides (zoom resets automatically).
                  </span>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() =>
                        setActiveIndex(
                          (prev) => (prev - 1 + GALLERY_SLIDES.length) % GALLERY_SLIDES.length,
                        )
                      }
                    >
                      Prev
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => setActiveIndex((prev) => (prev + 1) % GALLERY_SLIDES.length)}
                    >
                      Next Slide
                    </Button>
                  </div>
                </div>
              ) : undefined
            }
          />
        </section>

        {/* 02 Code Snippet */}
        <section id="snippet" className="mb-16">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-primary/10 text-primary">
              <span className="text-sm font-bold">02</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Code Snippet</h2>
          </div>
          <CodeBlock filename="src/ui/Lightbox.tsx" copyText={CODE_SNIPPET}>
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
          <CodeBlock filename="Lightbox.tsx" copyText={COPY_PASTE_SNIPPET}>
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
