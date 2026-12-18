import { act, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AlertDialog } from "./AlertDialog";
import { Dialog } from "./Dialog";

afterEach(() => {
  vi.useRealTimers();
  document.body.style.overflow = "";
  delete document.body.dataset.rpScrollLocks;
  delete document.body.dataset.rpPrevOverflow;
});

describe("Dialog", () => {
  it("renders compound sections when open and closes via close button", () => {
    const onClose = vi.fn();

    render(
      <Dialog open onClose={onClose}>
        <Dialog.Header>
          <Dialog.Title>Edit Project</Dialog.Title>
          <Dialog.Description>Update project metadata.</Dialog.Description>
        </Dialog.Header>
        <Dialog.Content>
          <p>Project form body</p>
        </Dialog.Content>
        <Dialog.Footer>
          <button type="button">Save</button>
        </Dialog.Footer>
      </Dialog>,
    );

    expect(screen.getByRole("dialog")).toHaveAttribute("aria-modal", "true");
    expect(screen.getByText("Edit Project")).toBeInTheDocument();
    expect(screen.getByText("Update project metadata.")).toBeInTheDocument();
    expect(screen.getByText("Project form body")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Close dialog" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("closes on Escape and backdrop click unless closeDisabled is true", () => {
    const onClose = vi.fn();
    const { rerender } = render(
      <Dialog open onClose={onClose}>
        <Dialog.Header>
          <Dialog.Title>Confirm</Dialog.Title>
        </Dialog.Header>
      </Dialog>,
    );

    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);

    const dialog = screen.getByRole("dialog");
    const backdrop = dialog.previousElementSibling;
    expect(backdrop).not.toBeNull();
    if (backdrop) {
      fireEvent.click(backdrop);
    }
    expect(onClose).toHaveBeenCalledTimes(2);

    onClose.mockClear();
    rerender(
      <Dialog open closeDisabled onClose={onClose}>
        <Dialog.Header>
          <Dialog.Title>Saving...</Dialog.Title>
        </Dialog.Header>
      </Dialog>,
    );

    expect(screen.getByRole("button", { name: "Close dialog" })).toBeDisabled();
    fireEvent.keyDown(document, { key: "Escape" });
    if (backdrop) {
      fireEvent.click(backdrop);
    }
    fireEvent.click(screen.getByRole("button", { name: "Close dialog" }));
    expect(onClose).not.toHaveBeenCalled();
  });

  it("maintains ref-counted body scroll lock when AlertDialog closes over Dialog", () => {
    function NestedOverlayHarness() {
      const [dialogOpen, setDialogOpen] = useState(true);
      const [alertOpen, setAlertOpen] = useState(true);

      return (
        <>
          <button type="button" onClick={() => setAlertOpen(false)}>
            Dismiss alert
          </button>
          <button type="button" onClick={() => setDialogOpen(false)}>
            Dismiss dialog
          </button>
          <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)}>
            <Dialog.Header>
              <Dialog.Title>Parent Dialog</Dialog.Title>
            </Dialog.Header>
          </Dialog>
          <AlertDialog
            open={alertOpen}
            onClose={() => setAlertOpen(false)}
            onConfirm={() => setAlertOpen(false)}
            title="Delete draft?"
            description="This draft will be permanently removed."
          />
        </>
      );
    }

    render(<NestedOverlayHarness />);
    expect(document.body.style.overflow).toBe("hidden");

    fireEvent.click(screen.getByRole("button", { name: "Dismiss alert" }));
    expect(document.body.style.overflow).toBe("hidden");

    fireEvent.click(screen.getByRole("button", { name: "Dismiss dialog" }));
    expect(document.body.style.overflow).toBe("");
  });

  it("freezes children during exit animation when data clears on close", () => {
    vi.useFakeTimers();

    const { rerender } = render(
      <Dialog open onClose={() => {}}>
        <Dialog.Header>
          <Dialog.Title>Invoice #INV-2048</Dialog.Title>
          <Dialog.Description>Paid on Dec 10</Dialog.Description>
        </Dialog.Header>
      </Dialog>,
    );

    expect(screen.getByText("Invoice #INV-2048")).toBeInTheDocument();

    rerender(
      <Dialog open={false} onClose={() => {}}>
        {null}
      </Dialog>,
    );

    // Within 200ms exit animation window, frozen content must remain rendered
    expect(screen.getByText("Invoice #INV-2048")).toBeInTheDocument();
    expect(screen.getByText("Paid on Dec 10")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(220);
    });

    expect(screen.queryByText("Invoice #INV-2048")).not.toBeInTheDocument();
  });
});
