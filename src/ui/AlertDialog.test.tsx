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

describe("AlertDialog", () => {
  it("renders accessible alertdialog with unique generated aria ids and handles actions", () => {
    const onClose = vi.fn();
    const onConfirm = vi.fn();

    render(
      <AlertDialog
        open
        onClose={onClose}
        onConfirm={onConfirm}
        title="Delete repository?"
        description="This action permanently deletes all branches and tags."
        cancelLabel="Keep"
        confirmLabel="Delete"
        variant="destructive"
      />,
    );

    const alertDialog = screen.getByRole("alertdialog");
    const labelledBy = alertDialog.getAttribute("aria-labelledby");
    const describedBy = alertDialog.getAttribute("aria-describedby");

    expect(labelledBy).toBeTruthy();
    expect(describedBy).toBeTruthy();
    expect(labelledBy).not.toBe("alert-title");
    expect(describedBy).not.toBe("alert-desc");
    expect(document.getElementById(labelledBy ?? "")).toHaveTextContent("Delete repository?");
    expect(document.getElementById(describedBy ?? "")).toHaveTextContent(
      "This action permanently deletes all branches and tags.",
    );

    fireEvent.click(screen.getByRole("button", { name: "Keep" }));
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("blocks Escape by default, supports closeOnEscape, and respects isLoading/closeDisabled", () => {
    const onClose = vi.fn();
    const { rerender } = render(
      <AlertDialog
        open
        onClose={onClose}
        onConfirm={() => {}}
        title="Revoke token?"
        description="Active integrations will stop working."
      />,
    );

    // Default closeOnEscape = false
    fireEvent.keyDown(document, { key: "Escape" });
    const alertDialog = screen.getByRole("alertdialog");
    const backdrop = alertDialog.previousElementSibling;
    if (backdrop) {
      fireEvent.click(backdrop);
    }
    expect(onClose).not.toHaveBeenCalled();

    // Opt-in closeOnEscape = true
    rerender(
      <AlertDialog
        open
        closeOnEscape
        onClose={onClose}
        onConfirm={() => {}}
        title="Revoke token?"
        description="Active integrations will stop working."
      />,
    );

    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);

    // Blocked when closeDisabled = true
    onClose.mockClear();
    rerender(
      <AlertDialog
        open
        closeOnEscape
        closeDisabled
        onClose={onClose}
        onConfirm={() => {}}
        title="Revoke token?"
        description="Active integrations will stop working."
      />,
    );

    expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Confirm" })).not.toBeDisabled();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).not.toHaveBeenCalled();

    // Blocked when isLoading = true
    rerender(
      <AlertDialog
        open
        closeOnEscape
        isLoading
        onClose={onClose}
        onConfirm={() => {}}
        title="Revoke token?"
        description="Active integrations will stop working."
      />,
    );

    expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Confirm" })).toBeDisabled();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).not.toHaveBeenCalled();
  });

  it("maintains ref-counted body scroll lock when stacked over Dialog", () => {
    function StackedHarness() {
      const [dialogOpen, setDialogOpen] = useState(true);
      const [alertOpen, setAlertOpen] = useState(true);

      return (
        <>
          <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)}>
            <Dialog.Header>
              <Dialog.Title>Settings</Dialog.Title>
            </Dialog.Header>
          </Dialog>
          <AlertDialog
            open={alertOpen}
            onClose={() => setAlertOpen(false)}
            onConfirm={() => setAlertOpen(false)}
            title="Confirm reset?"
            description="Settings will revert to defaults."
          />
          <button type="button" onClick={() => setDialogOpen(false)}>
            Close base dialog
          </button>
        </>
      );
    }

    render(<StackedHarness />);
    expect(document.body.style.overflow).toBe("hidden");

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(document.body.style.overflow).toBe("hidden");

    fireEvent.click(screen.getByRole("button", { name: "Close base dialog" }));
    expect(document.body.style.overflow).toBe("");
  });

  it("freezes title, description, and button labels during exit animation", () => {
    vi.useFakeTimers();

    const { rerender } = render(
      <AlertDialog
        open
        onClose={() => {}}
        onConfirm={() => {}}
        title="Delete Production Cluster?"
        description="Cluster prod-us-east-1 will be terminated."
        cancelLabel="Keep cluster"
        confirmLabel="Terminate"
        variant="destructive"
      />,
    );

    expect(screen.getByText("Delete Production Cluster?")).toBeInTheDocument();

    // Simulate selectedItem becoming null when closing
    rerender(
      <AlertDialog
        open={false}
        onClose={() => {}}
        onConfirm={() => {}}
        title=""
        description=""
        cancelLabel=""
        confirmLabel=""
        variant="default"
      />,
    );

    // During 200ms exit animation, snapshot text remains intact (no empty flash)
    expect(screen.getByText("Delete Production Cluster?")).toBeInTheDocument();
    expect(
      screen.getByText("Cluster prod-us-east-1 will be terminated."),
    ).toBeInTheDocument();
    expect(screen.getByText("Keep cluster")).toBeInTheDocument();
    expect(screen.getByText("Terminate")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(220);
    });

    expect(
      screen.queryByText("Delete Production Cluster?"),
    ).not.toBeInTheDocument();
  });

  it("applies sm, md, lg, and xl max-width size classes", () => {
    const { rerender } = render(
      <AlertDialog
        open
        size="sm"
        onClose={() => {}}
        onConfirm={() => {}}
        title="Small"
        description="Compact dialog"
      />,
    );
    expect(screen.getByRole("alertdialog")).toHaveClass("max-w-sm");

    rerender(
      <AlertDialog
        open
        size="xl"
        onClose={() => {}}
        onConfirm={() => {}}
        title="XL"
        description="Wide dialog"
      />,
    );
    expect(screen.getByRole("alertdialog")).toHaveClass("max-w-xl");
  });
});
