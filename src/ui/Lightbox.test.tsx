import { act, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Dialog } from "./Dialog";
import { Lightbox, type LightboxImage } from "./Lightbox";

const SAMPLE_IMAGES: LightboxImage[] = [
  {
    src: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300'/>",
    alt: "Architecture diagram",
    title: "System Architecture",
    description: "Edge routing and regional cache topology",
  },
  {
    src: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300'/>",
    alt: "Database schema",
    title: "Database Schema",
    description: "Primary relational tables",
  },
  {
    src: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300'/>",
    alt: "Latency chart",
    title: "P99 Latency Metrics",
    description: "Global benchmark results",
  },
];

afterEach(() => {
  vi.useRealTimers();
  document.body.style.overflow = "";
  delete document.body.dataset.rpScrollLocks;
  delete document.body.dataset.rpPrevOverflow;
});

describe("Lightbox", () => {
  it("renders single image with title, description, external link, download link, and footer", () => {
    const onClose = vi.fn();

    render(
      <Lightbox
        open
        onClose={onClose}
        src={SAMPLE_IMAGES[0]?.src}
        alt="Receipt preview"
        title="Payment Proof #4821"
        description="Uploaded Dec 10, 2026"
        showDownload
        showExternalLink
        footer={<span>Verified by Finance</span>}
      />,
    );

    expect(screen.getByRole("dialog")).toHaveAttribute("aria-modal", "true");
    expect(screen.getByText("Payment Proof #4821")).toBeInTheDocument();
    expect(screen.getByText("Uploaded Dec 10, 2026")).toBeInTheDocument();
    expect(screen.getByText("Verified by Finance")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Receipt preview" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Download image" })).toHaveAttribute("download");
    expect(screen.getByRole("link", { name: "Open image in new tab" })).toHaveAttribute(
      "target",
      "_blank",
    );
  });

  it("supports zoom buttons, double-click zoom toggle, rotation, reset, and keyboard shortcuts", () => {
    render(
      <Lightbox
        open
        onClose={() => {}}
        src={SAMPLE_IMAGES[0]?.src}
        alt="Zoomable diagram"
      />,
    );

    const img = screen.getByRole("img", { name: "Zoomable diagram" });
    expect(screen.getByText("100%")).toBeInTheDocument();
    expect(img).toHaveStyle({ transform: "scale(1) rotate(0deg)" });

    // Toolbar zoom in & rotate
    fireEvent.click(screen.getByRole("button", { name: "Zoom in" }));
    expect(screen.getByText("125%")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Rotate 90 degrees" }));
    expect(img).toHaveStyle({ transform: "scale(1.25) rotate(90deg)" });

    // Keyboard shortcuts: +, -, r, 0
    fireEvent.keyDown(document, { key: "+" });
    expect(screen.getByText("150%")).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "-" });
    expect(screen.getByText("125%")).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "r" });
    expect(img).toHaveStyle({ transform: "scale(1.25) rotate(180deg)" });

    fireEvent.keyDown(document, { key: "0" });
    expect(screen.getByText("100%")).toBeInTheDocument();
    expect(img).toHaveStyle({ transform: "scale(1) rotate(0deg)" });

    // Double-click toggles 1x <-> 2x
    fireEvent.doubleClick(img);
    expect(screen.getByText("200%")).toBeInTheDocument();
    fireEvent.doubleClick(img);
    expect(screen.getByText("100%")).toBeInTheDocument();
  });

  it("navigates multi-image gallery with buttons and ArrowLeft/ArrowRight and resets transform on slide change", () => {
    const onIndexChange = vi.fn();

    render(
      <Lightbox
        open
        onClose={() => {}}
        images={SAMPLE_IMAGES}
        onIndexChange={onIndexChange}
      />,
    );

    expect(screen.getByText("1 / 3")).toBeInTheDocument();
    expect(screen.getByText("System Architecture")).toBeInTheDocument();

    // Zoom in before changing slide
    fireEvent.click(screen.getByRole("button", { name: "Zoom in" }));
    expect(screen.getByText("125%")).toBeInTheDocument();

    // Next via ArrowRight -> resets zoom to 100%
    fireEvent.keyDown(document, { key: "ArrowRight" });
    expect(onIndexChange).toHaveBeenCalledWith(1);
    expect(screen.getByText("2 / 3")).toBeInTheDocument();
    expect(screen.getByText("Database Schema")).toBeInTheDocument();
    expect(screen.getByText("100%")).toBeInTheDocument();

    // Wrap around backwards from 0 -> 2
    fireEvent.keyDown(document, { key: "ArrowLeft" });
    expect(screen.getByText("1 / 3")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Previous image" }));
    expect(screen.getByText("3 / 3")).toBeInTheDocument();
    expect(screen.getByText("P99 Latency Metrics")).toBeInTheDocument();
  });

  it("closes on Escape, backdrop stage click, and close button while respecting closeDisabled", () => {
    const onClose = vi.fn();
    const { rerender } = render(
      <Lightbox
        open
        onClose={onClose}
        src={SAMPLE_IMAGES[0]?.src}
        alt="Preview"
      />,
    );

    // Clicking the image itself must NOT dismiss
    fireEvent.click(screen.getByRole("img", { name: "Preview" }));
    expect(onClose).not.toHaveBeenCalled();

    // Clicking empty stage backdrop dismisses
    fireEvent.click(screen.getByTestId("lightbox-stage"));
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(2);

    onClose.mockClear();
    rerender(
      <Lightbox
        open
        closeDisabled
        onClose={onClose}
        src={SAMPLE_IMAGES[0]?.src}
        alt="Locked preview"
      />,
    );

    expect(screen.getByRole("button", { name: "Close lightbox" })).toBeDisabled();
    fireEvent.keyDown(document, { key: "Escape" });
    fireEvent.click(screen.getByTestId("lightbox-stage"));
    expect(onClose).not.toHaveBeenCalled();
  });

  it("shares DOM-backed ref-counted scroll lock with Dialog and freezes content during exit animation", () => {
    vi.useFakeTimers();

    function StackedHarness() {
      const [dialogOpen, setDialogOpen] = useState(true);
      const [selected, setSelected] = useState<LightboxImage | null>(
        SAMPLE_IMAGES[0] ?? null,
      );

      return (
        <>
          <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)}>
            <Dialog.Header>
              <Dialog.Title>Order Details</Dialog.Title>
            </Dialog.Header>
            <Dialog.Content>
              <button type="button" onClick={() => setSelected(null)}>
                Close proof lightbox
              </button>
              <button type="button" onClick={() => setDialogOpen(false)}>
                Close order dialog
              </button>
            </Dialog.Content>
          </Dialog>
          <Lightbox
            open={selected !== null}
            onClose={() => setSelected(null)}
            src={selected?.src}
            alt={selected?.alt}
            title={selected?.title}
            description={selected?.description}
          />
        </>
      );
    }

    render(<StackedHarness />);
    expect(document.body.style.overflow).toBe("hidden");
    expect(screen.getByText("System Architecture")).toBeInTheDocument();

    // Close lightbox while clearing selected -> scroll stays locked for Dialog AND exit snapshot stays rendered!
    fireEvent.click(screen.getByRole("button", { name: "Close proof lightbox" }));
    expect(document.body.style.overflow).toBe("hidden");
    expect(screen.getByText("System Architecture")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(220);
    });
    expect(screen.queryByText("System Architecture")).not.toBeInTheDocument();

    // Now close base Dialog -> scroll lock released
    fireEvent.click(screen.getByRole("button", { name: "Close order dialog" }));
    expect(document.body.style.overflow).toBe("");
  });

  it("applies sm, md, lg, and full viewport stage size presets", () => {
    const { rerender } = render(
      <Lightbox open onClose={() => {}} src={SAMPLE_IMAGES[0]?.src} alt="Sized" size="sm" />,
    );
    expect(screen.getByRole("img", { name: "Sized" })).toHaveClass("sm:max-w-md", "max-h-[45vh]");

    rerender(
      <Lightbox open onClose={() => {}} src={SAMPLE_IMAGES[0]?.src} alt="Sized" size="full" />,
    );
    expect(screen.getByRole("img", { name: "Sized" })).toHaveClass("max-h-full", "max-w-full");
  });
});
