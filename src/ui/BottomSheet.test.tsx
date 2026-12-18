import { act, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AlertDialog } from "./AlertDialog";
import { BottomSheet } from "./BottomSheet";

afterEach(() => {
  vi.useRealTimers();
  document.body.style.overflow = "";
  delete document.body.dataset.rpScrollLocks;
  delete document.body.dataset.rpPrevOverflow;
});

describe("BottomSheet", () => {
  it("renders shorthand title, description, body, and footer when open", () => {
    const onOpenChange = vi.fn();

    render(
      <BottomSheet
        open
        onOpenChange={onOpenChange}
        title="Filter Components"
        description="Select categories to refine results."
        footer={<button type="button">Apply</button>}
      >
        <p>Filter body content</p>
      </BottomSheet>,
    );

    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(screen.getByText("Filter Components")).toBeInTheDocument();
    expect(
      screen.getByText("Select categories to refine results."),
    ).toBeInTheDocument();
    expect(screen.getByText("Filter body content")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Apply" })).toBeInTheDocument();
  });

  it("supports compound sub-components and closes via BottomSheet.Close", () => {
    const onOpenChange = vi.fn();

    render(
      <BottomSheet open onOpenChange={onOpenChange} desktopCentered>
        <BottomSheet.Header>
          <BottomSheet.Title>Workspace Settings</BottomSheet.Title>
          <BottomSheet.Description>
            Configure project preferences.
          </BottomSheet.Description>
        </BottomSheet.Header>
        <BottomSheet.Body>
          <input placeholder="Workspace name" />
        </BottomSheet.Body>
        <BottomSheet.Footer>
          <BottomSheet.Close>Cancel</BottomSheet.Close>
        </BottomSheet.Footer>
      </BottomSheet>,
    );

    expect(screen.getByText("Workspace Settings")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Workspace name")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("closes on Escape key and respects closeDisabled", () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <BottomSheet open onOpenChange={onOpenChange} title="Confirm">
        <p>Body</p>
      </BottomSheet>,
    );

    fireEvent.keyDown(document, { key: "Escape" });
    expect(onOpenChange).toHaveBeenCalledWith(false);

    onOpenChange.mockClear();
    rerender(
      <BottomSheet
        open
        closeDisabled
        onOpenChange={onOpenChange}
        title="Saving..."
      >
        <p>Please wait</p>
      </BottomSheet>,
    );

    fireEvent.keyDown(document, { key: "Escape" });
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("traps focus with Tab and Shift+Tab inside the panel", () => {
    render(
      <BottomSheet
        open
        onOpenChange={() => {}}
        showCloseButton={false}
        title="Focus Trap"
      >
        <button type="button">First action</button>
        <button type="button">Second action</button>
      </BottomSheet>,
    );

    const first = screen.getByRole("button", { name: "First action" });
    const second = screen.getByRole("button", { name: "Second action" });

    second.focus();
    expect(second).toHaveFocus();
    fireEvent.keyDown(document, { key: "Tab" });
    expect(first).toHaveFocus();

    fireEvent.keyDown(document, { key: "Tab", shiftKey: true });
    expect(second).toHaveFocus();
  });

  it("maintains DOM-backed ref-counted body scroll lock across BottomSheet and AlertDialog", () => {
    document.body.style.overflow = "auto";

    function CrossOverlayHarness() {
      const [sheetOpen, setSheetOpen] = useState(true);
      const [alertOpen, setAlertOpen] = useState(true);

      return (
        <>
          <button type="button" onClick={() => setAlertOpen(false)}>
            Close alert
          </button>
          <button type="button" onClick={() => setSheetOpen(false)}>
            Close sheet
          </button>
          <BottomSheet
            open={sheetOpen}
            onOpenChange={setSheetOpen}
            title="Sheet 1"
          >
            <p>One</p>
          </BottomSheet>
          <AlertDialog
            open={alertOpen}
            onClose={() => setAlertOpen(false)}
            onConfirm={() => setAlertOpen(false)}
            title="Discard?"
            description="Unsaved changes will be lost."
          />
        </>
      );
    }

    render(<CrossOverlayHarness />);
    expect(document.body.style.overflow).toBe("hidden");

    fireEvent.click(screen.getByRole("button", { name: "Close alert" }));
    expect(document.body.style.overflow).toBe("hidden");

    fireEvent.click(screen.getByRole("button", { name: "Close sheet" }));
    expect(document.body.style.overflow).toBe("auto");
  });

  it("freezes content during exit animation so closing never flashes empty text", () => {
    vi.useFakeTimers();

    const { rerender } = render(
      <BottomSheet
        open
        onOpenChange={() => {}}
        title="Release v2.4"
        description="Deploy notes summary"
      >
        <p>Detailed changelog payload</p>
      </BottomSheet>,
    );

    expect(screen.getByText("Release v2.4")).toBeInTheDocument();
    expect(screen.getByText("Detailed changelog payload")).toBeInTheDocument();

    rerender(
      <BottomSheet
        open={false}
        onOpenChange={() => {}}
        title={undefined}
        description={undefined}
      >
        {null}
      </BottomSheet>,
    );

    // Still mounted during 280ms exit animation with frozen content intact
    expect(screen.getByText("Release v2.4")).toBeInTheDocument();
    expect(screen.getByText("Deploy notes summary")).toBeInTheDocument();
    expect(screen.getByText("Detailed changelog payload")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(screen.queryByText("Release v2.4")).not.toBeInTheDocument();
  });

  it("closes when swiped down past threshold on mobile and snaps back if short", () => {
    const onOpenChange = vi.fn();
    render(
      <BottomSheet
        open
        desktopCentered={false}
        onOpenChange={onOpenChange}
        title="Swipe Test"
      >
        <p>Swipe body</p>
      </BottomSheet>,
    );

    const dialog = screen.getByRole("dialog");

    // Short swipe (< 72px) snaps back without closing
    fireEvent.touchStart(dialog, { touches: [{ clientY: 100 }] });
    fireEvent.touchMove(dialog, { touches: [{ clientY: 140 }] });
    fireEvent.touchEnd(dialog);
    expect(onOpenChange).not.toHaveBeenCalled();

    // Long swipe (>= 72px) closes the sheet
    fireEvent.touchStart(dialog, { touches: [{ clientY: 100 }] });
    fireEvent.touchMove(dialog, { touches: [{ clientY: 195 }] });
    fireEvent.touchEnd(dialog);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("closes when dragged down via mouse pointer events in mobile/emulator mode", () => {
    const onOpenChange = vi.fn();
    render(
      <BottomSheet
        open
        desktopCentered={false}
        onOpenChange={onOpenChange}
        title="Pointer Drag Test"
      >
        <p>Pointer body</p>
      </BottomSheet>,
    );

    const dialog = screen.getByRole("dialog");

    fireEvent(
      dialog,
      new MouseEvent("pointerdown", { bubbles: true, button: 0, clientY: 100 }),
    );
    fireEvent(
      dialog,
      new MouseEvent("pointermove", { bubbles: true, clientY: 190 }),
    );
    fireEvent(dialog, new MouseEvent("pointerup", { bubbles: true }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
