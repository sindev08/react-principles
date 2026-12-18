"use client";

import { useState } from "react";
import { DocsPageLayout, CliInstallBlock } from "@/features/docs/components";
import { getStorybookComponentUrl } from "@/features/docs/lib/storybook";
import { CodeBlock } from "@/features/cookbook/components/CodeBlock";
import { UI_TEMPLATES } from "@/lib/ui-templates.generated";
import { cn } from "@/shared/utils/cn";
import { Timeline, type TimelineSize, type TimelineTrack } from "@/ui/Timeline";

const TOC_ITEMS = [
  { label: "Theme Preview", href: "#comparison" },
  { label: "Live Demo", href: "#demo" },
  { label: "Code Snippet", href: "#snippet" },
  { label: "Copy-Paste", href: "#copy-paste" },
  { label: "Props", href: "#props" },
];

const STORYBOOK_HREF = getStorybookComponentUrl("timeline");
const SIZES: TimelineSize[] = ["sm", "md", "lg"];
const ZOOMS = [1, 1.5, 2];

const DEMO_TRACKS: TimelineTrack[] = [
  {
    id: "video",
    label: "Video",
    color: "primary",
    clips: [
      { id: "v1", start: 0, end: 8, label: "Hook Intro" },
      { id: "v2", start: 8, end: 20, label: "Code Demo" },
      { id: "v3", start: 20, end: 28, label: "Outro CTA" },
    ],
  },
  {
    id: "audio",
    label: "Voiceover",
    color: "success",
    clips: [{ id: "a1", start: 0.5, end: 27.5, label: "voiceover-master.wav" }],
  },
  {
    id: "fx",
    label: "Captions",
    color: "warning",
    clips: [
      { id: "c1", start: 1, end: 9, label: "Block A" },
      { id: "c2", start: 11, end: 24, label: "Block B" },
    ],
  },
];

const CODE_SNIPPET = `import { Timeline } from "@/ui/Timeline";

<Timeline
  duration={30}
  currentTime={currentTime}
  onSeek={setCurrentTime}
  tracks={tracks}
  zoom={1.5}
  selectedClipId={selectedId}
  onClipClick={(clip, trackId) => {
    setSelectedId(clip.id);
    setCurrentTime(clip.start);
  }}
/>`;

const COPY_PASTE_SNIPPET = UI_TEMPLATES.Timeline ?? "";

const PROPS_ROWS = [
  { prop: "duration", type: "number", default: "—", description: "Total timeline duration in seconds." },
  { prop: "currentTime", type: "number", default: "—", description: "Controlled playhead timestamp in seconds." },
  { prop: "defaultCurrentTime", type: "number", default: "0", description: "Initial playhead timestamp when uncontrolled." },
  { prop: "onSeek", type: "(time: number) => void", default: "—", description: "Fired when scrubbing by pointer click/drag or keyboard arrows." },
  { prop: "tracks", type: "TimelineTrack[]", default: "[]", description: "Multi-track lanes ({ id, label, color?, clips })." },
  { prop: "zoom", type: "number", default: "1", description: "Horizontal zoom multiplier (>= 1) for detailed scrubbing." },
  { prop: "onClipClick", type: "(clip: TimelineClip, trackId: string) => void", default: "—", description: "Fired when clicking an individual clip block." },
  { prop: "selectedClipId", type: "string", default: "—", description: "Highlights the matching clip with a primary ring." },
  { prop: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Controls track row height." },
  { prop: "showRuler", type: "boolean", default: "true", description: "Displays or hides the top timestamp tick ruler." },
  { prop: "formatTime", type: "(seconds: number) => string", default: "mm:ss", description: "Custom formatter for playhead and ruler timestamps." },
  { prop: "className", type: "string", default: "—", description: "Additional classes merged into the timeline shell." },
];

function ThemedTimelinePreview({ dark }: { dark: boolean }) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border",
        dark
          ? "border-[#1f2937] bg-[#161b22] text-slate-100"
          : "border-slate-200 bg-white text-slate-900",
      )}
    >
      <div
        className={cn(
          "flex items-center justify-between border-b px-3 py-1.5 font-mono text-[11px]",
          dark ? "border-[#1f2937] bg-[#0d1117]" : "border-slate-200 bg-slate-50",
        )}
      >
        <span>00:08 / 00:30</span>
        <span className="text-slate-400">2 tracks</span>
      </div>
      <div className="space-y-2 p-3">
        <div className="relative h-7 rounded-md bg-primary/15 border border-primary/40 px-2 flex items-center text-[11px] font-semibold text-primary">
          Hook Intro
        </div>
        <div
          className={cn(
            "relative h-7 rounded-md border px-2 flex items-center text-[11px] font-semibold",
            dark
              ? "border-emerald-500/40 bg-emerald-950/50 text-emerald-300"
              : "border-emerald-300 bg-emerald-50 text-emerald-800",
          )}
        >
          voiceover-master.wav
        </div>
      </div>
    </div>
  );
}

export default function TimelineDocPage() {
  const [currentTime, setCurrentTime] = useState(9);
  const [selectedClipId, setSelectedClipId] = useState("v2");
  const [size, setSize] = useState<TimelineSize>("md");
  const [zoom, setZoom] = useState(1);
  const [showRuler, setShowRuler] = useState(true);

  return (
    <DocsPageLayout tocItems={TOC_ITEMS}>
      <div className="max-w-4xl">
        <nav className="mb-8 flex items-center gap-2 text-sm font-medium text-slate-500">
          <span className="cursor-pointer transition-colors hover:text-primary">Components</span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="cursor-pointer transition-colors hover:text-primary">Media</span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="text-slate-900 dark:text-white">Timeline</span>
        </nav>

        <div className="mb-12">
          <h1 className="mb-4 text-4xl font-black tracking-tight text-slate-900 dark:text-white md:text-5xl">
            Timeline
          </h1>
          <p className="text-lg leading-relaxed text-slate-600 dark:text-slate-400">
            Multi-track cue and clip timeline with proportional ruler ticks, pointer-drag playhead
            scrubbing, zoom scaling, and keyboard navigation.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {["Accessible", "Dark Mode", "3 Sizes", "Keyboard Nav", "Multi-Track"].map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 dark:border-[#1f2937] dark:bg-[#161b22] dark:text-slate-400"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <CliInstallBlock name="timeline" />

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
              <ThemedTimelinePreview dark={false} />
            </div>
            <div>
              <div className="mb-3 flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-indigo-500 shadow-xs shadow-indigo-400" />
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Dark</span>
              </div>
              <ThemedTimelinePreview dark />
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
              Explore zoomed tracks and scrubbing states in Storybook.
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
                  Zoom
                </span>
                <div className="flex gap-1.5">
                  {ZOOMS.map((entry) => (
                    <button
                      key={entry}
                      type="button"
                      onClick={() => setZoom(entry)}
                      className={cn(
                        "rounded-lg px-2.5 py-1 font-mono text-xs font-semibold transition-all",
                        zoom === entry
                          ? "bg-primary text-white"
                          : "bg-slate-100 text-slate-600 dark:bg-[#1f2937] dark:text-slate-400",
                      )}
                    >
                      {entry}x
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowRuler((prev) => !prev)}
                className={cn(
                  "rounded-lg px-3 py-1 text-xs font-semibold transition-all",
                  showRuler
                    ? "bg-primary text-white"
                    : "bg-slate-100 text-slate-600 dark:bg-[#1f2937] dark:text-slate-400",
                )}
              >
                Ruler
              </button>
            </div>

            <Timeline
              duration={30}
              currentTime={currentTime}
              onSeek={setCurrentTime}
              tracks={DEMO_TRACKS}
              zoom={zoom}
              size={size}
              showRuler={showRuler}
              selectedClipId={selectedClipId}
              onClipClick={(clip) => {
                setSelectedClipId(clip.id);
                setCurrentTime(clip.start);
              }}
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
          <CodeBlock filename="src/ui/Timeline.tsx" copyText={CODE_SNIPPET}>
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
          <CodeBlock filename="Timeline.tsx" copyText={COPY_PASTE_SNIPPET}>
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
