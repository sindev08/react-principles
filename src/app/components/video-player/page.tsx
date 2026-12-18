"use client";

import { useState } from "react";
import { DocsPageLayout, CliInstallBlock } from "@/features/docs/components";
import { getStorybookComponentUrl } from "@/features/docs/lib/storybook";
import { CodeBlock } from "@/features/cookbook/components/CodeBlock";
import { UI_TEMPLATES } from "@/lib/ui-templates.generated";
import { cn } from "@/shared/utils/cn";
import {
  VideoPlayer,
  type VideoPlayerAspectRatio,
  type VideoPlayerSize,
} from "@/ui/VideoPlayer";

const TOC_ITEMS = [
  { label: "Live Demo", href: "#demo" },
  { label: "Code Snippet", href: "#snippet" },
  { label: "Copy-Paste", href: "#copy-paste" },
  { label: "Props", href: "#props" },
];

const STORYBOOK_HREF = getStorybookComponentUrl("video-player");
const ASPECT_RATIOS: VideoPlayerAspectRatio[] = ["16/9", "9/16", "1/1", "4/5"];
const SIZES: VideoPlayerSize[] = ["sm", "md", "lg"];

function buildPosterSvg(aspect: VideoPlayerAspectRatio): string {
  const dims: Record<VideoPlayerAspectRatio, { w: number; h: number }> = {
    "16/9": { w: 1280, h: 720 },
    "9/16": { w: 720, h: 1280 },
    "1/1": { w: 900, h: 900 },
    "4/5": { w: 800, h: 1000 },
    auto: { w: 1280, h: 720 },
  };
  const { w, h } = dims[aspect];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <defs>
      <linearGradient id="vp" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#1e1b4b" />
        <stop offset="55%" stop-color="#312e81" />
        <stop offset="100%" stop-color="#0f172a" />
      </linearGradient>
    </defs>
    <rect width="${w}" height="${h}" fill="url(#vp)" />
    <circle cx="${Math.round(w * 0.82)}" cy="${Math.round(h * 0.2)}" r="${Math.round(Math.min(w, h) * 0.25)}" fill="rgba(99,102,241,0.22)" />
    <circle cx="${Math.round(w * 0.18)}" cy="${Math.round(h * 0.78)}" r="${Math.round(Math.min(w, h) * 0.28)}" fill="rgba(56,189,248,0.14)" />
    <text x="${Math.round(w * 0.08)}" y="${Math.round(h * 0.46)}" fill="#ffffff" font-family="system-ui, sans-serif" font-size="${Math.round(Math.min(w, h) * 0.07)}" font-weight="800">React Principles</text>
    <text x="${Math.round(w * 0.08)}" y="${Math.round(h * 0.54)}" fill="rgba(226,232,240,0.85)" font-family="ui-monospace, monospace" font-size="${Math.round(Math.min(w, h) * 0.032)}">${aspect} Preview Poster</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const CODE_SNIPPET = `import { VideoPlayer } from "@/ui/VideoPlayer";

<VideoPlayer
  src="/media/architecture-overview.mp4"
  poster="/media/architecture-poster.jpg"
  title="Feature-Sliced Architecture"
  aspectRatio="16/9"
  size="md"
  badge={
    <span className="rounded-full bg-white/15 px-2.5 py-0.5 font-mono text-xs text-white">
      1080p
    </span>
  }
  onTimeUpdate={(time, duration) => {
    console.warn("Progress:", time, duration);
  }}
/>`;

const COPY_PASTE_SNIPPET = UI_TEMPLATES.VideoPlayer ?? "";

const PROPS_ROWS = [
  { prop: "src", type: "string", default: "—", description: "Media source URL passed to the underlying HTML5 video element." },
  { prop: "poster", type: "string", default: "—", description: "Poster image URL displayed before playback begins." },
  { prop: "title", type: "string", default: "—", description: "Optional title rendered in the top gradient overlay." },
  { prop: "badge", type: "ReactNode", default: "—", description: "Optional badge or status pill slot in the top-right corner." },
  { prop: "aspectRatio", type: '"16/9" | "9/16" | "1/1" | "4/5" | "auto"', default: '"16/9"', description: "Locks the player container to standard landscape, vertical, or square ratios." },
  { prop: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Controls max container width and center play button scale." },
  { prop: "autoPlay", type: "boolean", default: "false", description: "Attempts automatic playback when mounted or source changes." },
  { prop: "loop", type: "boolean", default: "false", description: "Loops playback automatically upon reaching the end." },
  { prop: "muted", type: "boolean", default: "false", description: "Starts the video muted and syncs mute state." },
  { prop: "controls", type: "boolean", default: "true", description: "Shows or hides the custom bottom control bar." },
  { prop: "allowFullscreen", type: "boolean", default: "true", description: "Enables the fullscreen button and F keyboard shortcut." },
  { prop: "onPlay", type: "() => void", default: "—", description: "Callback fired when playback is triggered." },
  { prop: "onPause", type: "() => void", default: "—", description: "Callback fired when playback is paused." },
  { prop: "onEnded", type: "() => void", default: "—", description: "Callback fired when video playback ends." },
  { prop: "onTimeUpdate", type: "(time: number, duration: number) => void", default: "—", description: "Fired continuously during playback and scrubbing." },
  { prop: "className", type: "string", default: "—", description: "Additional classes merged into the outer player shell." },
];

export default function VideoPlayerDocPage() {
  const [aspectRatio, setAspectRatio] = useState<VideoPlayerAspectRatio>("16/9");
  const [size, setSize] = useState<VideoPlayerSize>("md");
  const [showControls, setShowControls] = useState(true);
  const [muted, setMuted] = useState(false);

  return (
    <DocsPageLayout tocItems={TOC_ITEMS}>
      <div className="max-w-4xl">
        {/* Breadcrumb */}
        <nav className="mb-8 flex items-center gap-2 text-sm font-medium text-slate-500">
          <span className="cursor-pointer transition-colors hover:text-primary">Components</span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="cursor-pointer transition-colors hover:text-primary">Media</span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="text-slate-900 dark:text-white">Video Player</span>
        </nav>

        {/* Header */}
        <div className="mb-12">
          <h1 className="mb-4 text-4xl font-black tracking-tight text-slate-900 dark:text-white md:text-5xl">
            Video Player
          </h1>
          <p className="text-lg leading-relaxed text-slate-600 dark:text-slate-400">
            Responsive HTML5 video player with a custom bottom scrubber bar, mute and volume
            controls, aspect-ratio presets, center play overlay, and keyboard shortcuts.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {["Accessible", "Dark Mode", "3 Sizes", "Keyboard Nav", "Aspect Ratios"].map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 dark:border-[#1f2937] dark:bg-[#161b22] dark:text-slate-400"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <CliInstallBlock name="video-player" />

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
              Explore all aspect ratios and player states in Storybook.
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
                  Aspect
                </span>
                <div className="flex gap-1.5">
                  {ASPECT_RATIOS.map((entry) => (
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

              <button
                type="button"
                onClick={() => setShowControls((prev) => !prev)}
                className={cn(
                  "rounded-lg px-3 py-1 text-xs font-semibold transition-all",
                  showControls
                    ? "bg-primary text-white"
                    : "bg-slate-100 text-slate-600 dark:bg-[#1f2937] dark:text-slate-400",
                )}
              >
                Controls
              </button>

              <button
                type="button"
                onClick={() => setMuted((prev) => !prev)}
                className={cn(
                  "rounded-lg px-3 py-1 text-xs font-semibold transition-all",
                  muted
                    ? "bg-primary text-white"
                    : "bg-slate-100 text-slate-600 dark:bg-[#1f2937] dark:text-slate-400",
                )}
              >
                Muted
              </button>
            </div>

            <div className="flex justify-center rounded-xl border border-slate-100 bg-slate-50 p-4 dark:border-[#1f2937] dark:bg-[#0d1117]">
              <VideoPlayer
                src=""
                poster={buildPosterSvg(aspectRatio)}
                title="Design System Overview"
                aspectRatio={aspectRatio}
                size={size}
                controls={showControls}
                muted={muted}
                badge={
                  <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-white">
                    {aspectRatio}
                  </span>
                }
              />
            </div>
          </div>
        </section>

        {/* 02 Code Snippet */}
        <section id="snippet" className="mb-16">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-primary/10 text-primary">
              <span className="text-sm font-bold">02</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Code Snippet</h2>
          </div>
          <CodeBlock filename="src/ui/VideoPlayer.tsx" copyText={CODE_SNIPPET}>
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
          <CodeBlock filename="VideoPlayer.tsx" copyText={COPY_PASTE_SNIPPET}>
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
