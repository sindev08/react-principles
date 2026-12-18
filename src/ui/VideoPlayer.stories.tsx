import type { Meta, StoryObj } from "@storybook/react";
import { StorySurface } from "./storybook-utils";
import { VideoPlayer } from "./VideoPlayer";

function createPosterSvg(title: string, subtitle: string, fromHex: string, toHex: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${fromHex}" />
        <stop offset="100%" stop-color="${toHex}" />
      </linearGradient>
    </defs>
    <rect width="1280" height="720" fill="url(#bg)" />
    <circle cx="1060" cy="140" r="220" fill="rgba(255,255,255,0.08)" />
    <circle cx="200" cy="580" r="240" fill="rgba(255,255,255,0.06)" />
    <text x="96" y="330" fill="#ffffff" font-family="system-ui, sans-serif" font-size="52" font-weight="800">${title}</text>
    <text x="96" y="390" fill="rgba(255,255,255,0.8)" font-family="system-ui, sans-serif" font-size="26">${subtitle}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const POSTER_16_9 = createPosterSvg(
  "Feature-Sliced Demo",
  "Custom bottom scrubber, mute toggle, and fullscreen support",
  "#1e1b4b",
  "#4338ca",
);

const POSTER_9_16 = createPosterSvg(
  "Vertical Reel",
  "9:16 mobile-first preview",
  "#0f172a",
  "#0284c7",
);

const meta = {
  title: "UI/VideoPlayer",
  component: VideoPlayer,
  args: {
    src: "",
    poster: POSTER_16_9,
    title: "React Principles Walkthrough",
  },
} satisfies Meta<typeof VideoPlayer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <StorySurface className="w-[620px]">
      <VideoPlayer
        {...args}
        badge={
          <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-white">
            1080p
          </span>
        }
      />
    </StorySurface>
  ),
};

export const VerticalReel: Story = {
  render: () => (
    <StorySurface className="flex w-[360px] justify-center">
      <VideoPlayer
        src=""
        poster={POSTER_9_16}
        title="Shorts Preview"
        aspectRatio="9/16"
        size="sm"
        badge={
          <span className="rounded-full bg-primary/90 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
            9:16
          </span>
        }
      />
    </StorySurface>
  ),
};

export const SquareWithoutControls: Story = {
  render: () => (
    <StorySurface className="w-[400px]">
      <VideoPlayer
        src=""
        poster={POSTER_16_9}
        aspectRatio="1/1"
        size="sm"
        controls={false}
      />
    </StorySurface>
  ),
};
