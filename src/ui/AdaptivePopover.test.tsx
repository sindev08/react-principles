import { fireEvent, render, screen } from "@testing-library/react";
import { useRef, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AdaptivePopover } from "./AdaptivePopover";

const originalMatchMedia = window.matchMedia;

function mockViewport(isDesktop: boolean) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: isDesktop,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
}

function PopoverHarness({
  initialOpen = false,
  triggerBottom = 40,
}: {
  initialOpen?: boolean;
  triggerBottom?: number;
}) {
  const [open, setOpen] = useState(initialOpen);
  const triggerRef = useRef<HTMLButtonElement>(null);

  return (
    <div>
      <button
        ref={(el) => {
          triggerRef.current = el;
          if (el) {
            el.getBoundingClientRect = () =>
              ({
                top: triggerBottom - 40,
                bottom: triggerBottom,
                left: 24,
                right: 224,
                width: 200,
                height: 40,
                x: 24,
                y: triggerBottom - 40,
                toJSON: () => ({}),
              }) as DOMRect;
          }
        }}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
      >
        Toggle overlay
      </button>
      <button type="button">Outside target</button>

      <AdaptivePopover
        triggerRef={triggerRef}
        open={open}
        onOpenChange={setOpen}
        mobileTitle="Mobile Sheet Title"
        matchTriggerWidth
      >
        <div>Adaptive overlay content</div>
      </AdaptivePopover>
    </div>
  );
}

describe("AdaptivePopover", () => {
  afterEach(() => {
    window.matchMedia = originalMatchMedia;
  });

  it("renders a portaled floating popover on desktop and closes on outside click or Escape", () => {
    mockViewport(true);
    render(<PopoverHarness />);

    fireEvent.click(screen.getByRole("button", { name: "Toggle overlay" }));

    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveAttribute("aria-modal", "false");
    expect(screen.getByText("Adaptive overlay content")).toBeInTheDocument();

    fireEvent.mouseDown(screen.getByRole("button", { name: "Outside target" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Toggle overlay" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("auto-flips above the trigger when there is insufficient space below", () => {
    mockViewport(true);
    Object.defineProperty(window, "innerHeight", {
      configurable: true,
      value: 768,
    });

    render(<PopoverHarness initialOpen triggerBottom={740} />);

    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveAttribute("data-placement", "top");
  });

  it("renders a modal BottomSheet with mobileTitle on mobile viewports", () => {
    mockViewport(false);
    render(<PopoverHarness initialOpen />);

    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(screen.getByText("Mobile Sheet Title")).toBeInTheDocument();
    expect(screen.getByText("Adaptive overlay content")).toBeInTheDocument();
  });
});
