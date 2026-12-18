import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Timeline, type TimelineTrack } from "./Timeline";

const TRACKS: TimelineTrack[] = [
  {
    id: "video",
    label: "Video Track",
    color: "primary",
    clips: [
      { id: "c1", start: 0, end: 10, label: "Intro Hook" },
      { id: "c2", start: 12, end: 24, label: "Main Demo" },
    ],
  },
  {
    id: "audio",
    label: "Voiceover",
    color: "success",
    clips: [{ id: "a1", start: 2, end: 28, label: "Narration.mp3" }],
  },
];

describe("Timeline", () => {
  it("renders tracks, clips, ruler, and formatted timestamps", () => {
    render(
      <Timeline
        duration={30}
        defaultCurrentTime={6}
        tracks={TRACKS}
        selectedClipId="c1"
      />,
    );

    expect(screen.getByText("Video Track")).toBeInTheDocument();
    expect(screen.getByText("Voiceover")).toBeInTheDocument();
    expect(screen.getByText("Intro Hook")).toBeInTheDocument();
    expect(screen.getByText("Main Demo")).toBeInTheDocument();
    expect(screen.getByText("Narration.mp3")).toBeInTheDocument();
    expect(screen.getByTestId("timeline-ruler")).toBeInTheDocument();
    expect(screen.getByText("00:06")).toBeInTheDocument();
    expect(screen.getByText("/ 00:30")).toBeInTheDocument();

    const selectedClip = screen.getByRole("button", { name: "Intro Hook" });
    expect(selectedClip).toHaveClass("ring-2", "ring-primary");
  });

  it("seeks proportionally on pointer click/drag and moves playhead", () => {
    const hadPointerEvent = "PointerEvent" in globalThis;
    if (!hadPointerEvent) {
      class MockPointerEvent extends MouseEvent {
        readonly pointerId: number;
        constructor(type: string, params: PointerEventInit = {}) {
          super(type, params);
          this.pointerId = params.pointerId ?? 0;
        }
      }
      Object.defineProperty(globalThis, "PointerEvent", {
        configurable: true,
        writable: true,
        value: MockPointerEvent,
      });
    }

    const onSeek = vi.fn();
    render(<Timeline duration={40} tracks={TRACKS} onSeek={onSeek} />);

    const canvas = screen.getByTestId("timeline-canvas");
    vi.spyOn(canvas, "getBoundingClientRect").mockReturnValue({
      left: 100,
      top: 0,
      right: 500,
      bottom: 100,
      width: 400,
      height: 100,
      x: 100,
      y: 0,
      toJSON: () => ({}),
    });

    // Click at 50% (x = 300 -> 20s)
    fireEvent.pointerDown(canvas, { button: 0, clientX: 300, pointerId: 1 });
    expect(onSeek).toHaveBeenCalledWith(20);
    expect(screen.getByTestId("timeline-playhead")).toHaveStyle({ left: "50%" });

    // Drag to 75% (x = 400 -> 30s)
    fireEvent.pointerMove(canvas, { clientX: 400, pointerId: 1 });
    expect(onSeek).toHaveBeenCalledWith(30);
    expect(screen.getByTestId("timeline-playhead")).toHaveStyle({ left: "75%" });

    fireEvent.pointerUp(canvas, { pointerId: 1 });

    // Trailing click from the pointer sequence does not double-seek
    fireEvent.click(canvas, { clientX: 400 });
    expect(onSeek).toHaveBeenCalledTimes(2);

    // Subsequent direct click without preceding pointerDown seeks normally
    fireEvent.click(canvas, { clientX: 200 });
    expect(onSeek).toHaveBeenCalledWith(10);
    expect(screen.getByTestId("timeline-playhead")).toHaveStyle({ left: "25%" });
  });

  it("triggers onClipClick without bubbling to scrub and supports keyboard scrubbing", () => {
    const onClipClick = vi.fn();
    const onSeek = vi.fn();

    render(
      <Timeline
        duration={30}
        defaultCurrentTime={5}
        tracks={TRACKS}
        onClipClick={onClipClick}
        onSeek={onSeek}
        showRuler={false}
      />,
    );

    expect(screen.queryByTestId("timeline-ruler")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Main Demo" }));
    expect(onClipClick).toHaveBeenCalledWith(
      { id: "c2", start: 12, end: 24, label: "Main Demo" },
      "video",
    );
    expect(onSeek).not.toHaveBeenCalled();

    const slider = screen.getByRole("slider", { name: "Timeline playhead" });
    fireEvent.keyDown(slider, { key: "ArrowRight" });
    expect(onSeek).toHaveBeenCalledWith(6);

    fireEvent.keyDown(slider, { key: "ArrowLeft", shiftKey: true });
    expect(onSeek).toHaveBeenCalledWith(1);
  });
});
