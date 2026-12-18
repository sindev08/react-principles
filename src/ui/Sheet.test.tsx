import { act, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AlertDialog } from "./AlertDialog";
import { Sheet } from "./Sheet";

afterEach(() => {
  vi.useRealTimers();
  document.body.style.overflow = "";
  delete document.body.dataset.rpScrollLocks;
  delete document.body.dataset.rpPrevOverflow;
});

describe("Sheet", () => {
  it("opens via Sheet.Trigger and closes via Sheet.Close", () => {
    function SheetHarness() {
      const [open, setOpen] = useState(false);
      return (
        <Sheet open={open} onOpenChange={setOpen}>
          <Sheet.Trigger>Open Inspector</Sheet.Trigger>
          <Sheet.Content>
            <Sheet.Header>
              <Sheet.Title>Node Inspector</Sheet.Title>
              <Sheet.Description>Inspect properties and metrics.</Sheet.Description>
            </Sheet.Header>
            <p>Inspector details</p>
            <Sheet.Footer>
              <Sheet.Close>Done</Sheet.Close>
            </Sheet.Footer>
          </Sheet.Content>
        </Sheet>
      );
    }

    render(<SheetHarness />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Open Inspector" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("Node Inspector")).toBeInTheDocument();
    expect(document.body.style.overflow).toBe("hidden");

    fireEvent.click(screen.getByRole("button", { name: "Done" }));
    expect(document.body.style.overflow).toBe("");
  });

  it("closes on Escape and backdrop click unless closeDisabled is true", () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <Sheet open onOpenChange={onOpenChange}>
        <Sheet.Content>
          <Sheet.Header>
            <Sheet.Title>Settings</Sheet.Title>
          </Sheet.Header>
          <Sheet.Footer>
            <Sheet.Close>Cancel</Sheet.Close>
          </Sheet.Footer>
        </Sheet.Content>
      </Sheet>,
    );

    fireEvent.keyDown(document, { key: "Escape" });
    expect(onOpenChange).toHaveBeenCalledWith(false);

    onOpenChange.mockClear();
    const dialog = screen.getByRole("dialog");
    const backdrop = dialog.previousElementSibling;
    if (backdrop) {
      fireEvent.click(backdrop);
    }
    expect(onOpenChange).toHaveBeenCalledWith(false);

    onOpenChange.mockClear();
    rerender(
      <Sheet open closeDisabled onOpenChange={onOpenChange}>
        <Sheet.Content>
          <Sheet.Header>
            <Sheet.Title>Uploading...</Sheet.Title>
          </Sheet.Header>
          <Sheet.Footer>
            <Sheet.Close>Cancel</Sheet.Close>
          </Sheet.Footer>
        </Sheet.Content>
      </Sheet>,
    );

    expect(screen.getByRole("button", { name: "Close sheet" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();

    fireEvent.keyDown(document, { key: "Escape" });
    if (backdrop) {
      fireEvent.click(backdrop);
    }
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("maintains ref-counted body scroll lock across Sheet and AlertDialog", () => {
    function NestedSheetAlert() {
      const [sheetOpen, setSheetOpen] = useState(true);
      const [alertOpen, setAlertOpen] = useState(true);

      return (
        <>
          <button type="button" onClick={() => setAlertOpen(false)}>
            Close inner alert
          </button>
          <button type="button" onClick={() => setSheetOpen(false)}>
            Close outer sheet
          </button>
          <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
            <Sheet.Content>
              <Sheet.Title>Outer Sheet</Sheet.Title>
            </Sheet.Content>
          </Sheet>
          <AlertDialog
            open={alertOpen}
            onClose={() => setAlertOpen(false)}
            onConfirm={() => setAlertOpen(false)}
            title="Discard edits?"
            description="Changes have not been saved."
          />
        </>
      );
    }

    render(<NestedSheetAlert />);
    expect(document.body.style.overflow).toBe("hidden");

    fireEvent.click(screen.getByRole("button", { name: "Close inner alert" }));
    expect(document.body.style.overflow).toBe("hidden");

    fireEvent.click(screen.getByRole("button", { name: "Close outer sheet" }));
    expect(document.body.style.overflow).toBe("");
  });

  it("freezes Sheet.Content children during exit animation", () => {
    vi.useFakeTimers();

    const { rerender } = render(
      <Sheet open onOpenChange={() => {}}>
        <Sheet.Content>
          <Sheet.Header>
            <Sheet.Title>Customer Profile: Ada</Sheet.Title>
          </Sheet.Header>
        </Sheet.Content>
      </Sheet>,
    );

    expect(screen.getByText("Customer Profile: Ada")).toBeInTheDocument();

    rerender(
      <Sheet open={false} onOpenChange={() => {}}>
        <Sheet.Content>{null}</Sheet.Content>
      </Sheet>,
    );

    // Still mounted during 300ms exit animation with frozen children intact
    expect(screen.getByText("Customer Profile: Ada")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(320);
    });

    expect(screen.queryByText("Customer Profile: Ada")).not.toBeInTheDocument();
  });
});
