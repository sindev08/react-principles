import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { VideoPlayer } from "./VideoPlayer";

describe("VideoPlayer", () => {
  let playSpy: ReturnType<typeof vi.spyOn>;
  let pauseSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    playSpy = vi
      .spyOn(HTMLMediaElement.prototype, "play")
      .mockImplementation(() => Promise.resolve());
    pauseSpy = vi
      .spyOn(HTMLMediaElement.prototype, "pause")
      .mockImplementation(() => {});
  });

  afterEach(() => {
    playSpy.mockRestore();
    pauseSpy.mockRestore();
  });

  it("renders title, badge, poster, and center play overlay when paused", () => {
    const { container } = render(
      <VideoPlayer
        src="https://example.com/demo.mp4"
        poster="https://example.com/poster.jpg"
        title="Product Walkthrough"
        badge={<span>HD</span>}
        aspectRatio="16/9"
      />,
    );

    expect(screen.getByText("Product Walkthrough")).toBeInTheDocument();
    expect(screen.getByText("HD")).toBeInTheDocument();
    const video = container.querySelector("video");
    expect(video).toHaveAttribute("poster", "https://example.com/poster.jpg");
    expect(screen.getAllByRole("button", { name: "Play video" })).toHaveLength(2);
    expect(screen.getByText("00:00 / 00:00")).toBeInTheDocument();
  });

  it("toggles play and pause via buttons and triggers callbacks", () => {
    const onPlay = vi.fn();
    const onPause = vi.fn();

    const { container } = render(
      <VideoPlayer
        src="https://example.com/demo.mp4"
        onPlay={onPlay}
        onPause={onPause}
      />,
    );

    const video = container.querySelector("video");
    expect(video).not.toBeNull();

    // Initially paused in jsdom
    const playButtons = screen.getAllByRole("button", { name: "Play video" });
    const firstPlayBtn = playButtons[0];
    expect(firstPlayBtn).toBeDefined();
    if (firstPlayBtn) fireEvent.click(firstPlayBtn);

    expect(playSpy).toHaveBeenCalledTimes(1);
    expect(onPlay).toHaveBeenCalledTimes(1);

    // Simulate browser media state becoming playing so pause branch runs
    if (video) {
      Object.defineProperty(video, "paused", { configurable: true, value: false });
    }
    fireEvent.click(screen.getByRole("button", { name: "Pause video" }));
    expect(pauseSpy).toHaveBeenCalledTimes(1);
    expect(onPause).toHaveBeenCalledTimes(1);
  });

  it("formats metadata duration, seeks via scrubber, and updates mute/volume", () => {
    const onTimeUpdate = vi.fn();
    const { container } = render(
      <VideoPlayer
        src="https://example.com/demo.mp4"
        onTimeUpdate={onTimeUpdate}
      />,
    );

    const video = container.querySelector("video");
    expect(video).not.toBeNull();
    if (video) {
      Object.defineProperty(video, "duration", { configurable: true, value: 125 });
      fireEvent.loadedMetadata(video);
    }

    expect(screen.getByText("00:00 / 02:05")).toBeInTheDocument();

    const scrubber = screen.getByRole("slider", { name: "Seek video" });
    fireEvent.change(scrubber, { target: { value: "65" } });
    expect(screen.getByText("01:05 / 02:05")).toBeInTheDocument();
    expect(onTimeUpdate).toHaveBeenCalledWith(65, 125);

    fireEvent.click(screen.getByRole("button", { name: "Mute video" }));
    expect(screen.getByRole("button", { name: "Unmute video" })).toBeInTheDocument();

    const volumeSlider = screen.getByRole("slider", { name: "Volume" });
    fireEvent.change(volumeSlider, { target: { value: "0.5" } });
    expect(screen.getByRole("button", { name: "Mute video" })).toBeInTheDocument();
  });

  it("supports aspect ratio variants, hidden controls, and keyboard shortcuts", () => {
    const { container, rerender } = render(
      <VideoPlayer
        src="https://example.com/reel.mp4"
        aspectRatio="9/16"
        size="sm"
        controls={false}
      />,
    );

    const region = screen.getByRole("region", { name: "Video player" });
    expect(region).toHaveClass("aspect-[9/16]", "max-w-xs");
    expect(screen.queryByRole("slider", { name: "Seek video" })).not.toBeInTheDocument();

    rerender(
      <VideoPlayer
        src="https://example.com/square.mp4"
        aspectRatio="1/1"
        size="lg"
        controls
      />,
    );
    expect(region).toHaveClass("aspect-square", "max-w-3xl");

    fireEvent.keyDown(region, { key: "m" });
    expect(screen.getByRole("button", { name: "Unmute video" })).toBeInTheDocument();

    const video = container.querySelector("video");
    expect(video).not.toBeNull();
    if (video) {
      fireEvent.ended(video);
    }
    expect(screen.getAllByRole("button", { name: "Play video" }).length).toBeGreaterThan(0);
  });
});
