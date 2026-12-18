import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { StorySurface } from "./storybook-utils";
import { Timeline, type TimelineTrack } from "./Timeline";

const SAMPLE_TRACKS: TimelineTrack[] = [
  {
    id: "video",
    label: "Video Clips",
    color: "primary",
    clips: [
      { id: "v1", start: 0, end: 6, label: "Hook Intro" },
      { id: "v2", start: 6, end: 18, label: "Architecture Walk" },
      { id: "v3", start: 18, end: 26, label: "Summary CTA" },
    ],
  },
  {
    id: "audio",
    label: "Voiceover",
    color: "success",
    clips: [{ id: "a1", start: 0.5, end: 25.5, label: "narration-master.wav" }],
  },
  {
    id: "captions",
    label: "Captions",
    color: "warning",
    clips: [
      { id: "c1", start: 1, end: 8, label: "Subtitle Batch A" },
      { id: "c2", start: 10, end: 22, label: "Subtitle Batch B" },
    ],
  },
];

const meta = {
  title: "UI/Timeline",
  component: Timeline,
  args: {
    duration: 28,
    tracks: SAMPLE_TRACKS,
  },
} satisfies Meta<typeof Timeline>;

export default meta;
type Story = StoryObj<typeof meta>;

function InteractiveTimelineDemo({ zoom = 1 }: { zoom?: number }) {
  const [time, setTime] = useState(7.5);
  const [selectedClipId, setSelectedClipId] = useState("v2");

  return (
    <StorySurface className="w-[680px]">
      <Timeline
        duration={28}
        currentTime={time}
        onSeek={setTime}
        tracks={SAMPLE_TRACKS}
        zoom={zoom}
        selectedClipId={selectedClipId}
        onClipClick={(clip) => {
          setSelectedClipId(clip.id);
          setTime(clip.start);
        }}
      />
    </StorySurface>
  );
}

export const Default: Story = {
  render: () => <InteractiveTimelineDemo />,
};

export const ZoomedMultiTrack: Story = {
  render: () => <InteractiveTimelineDemo zoom={2} />,
};
