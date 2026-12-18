import { act, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AlertDialog } from "./AlertDialog";
import { Drawer } from "./Drawer";

afterEach(() => {
  vi.useRealTimers();
  document.body.style.overflow = "";
  delete document.body.dataset.rpScrollLocks;
  delete document.body.dataset.rpPrevOverflow;
});

describe("Drawer", () => {
  it("renders compound sub-components when open and closes via close button", () => {
    const onClose = vi.fn();

    render(
      <Drawer open onClose={onClose} side="left" size="sm">
        <Drawer.Header>
          <Drawer.Title>Navigation</Drawer.Title>
          <Drawer.Description>Quick workspace links.</Drawer.Description>
        </Drawer.Header>
        <Drawer.Content>
          <p>Drawer body items</p>
        </Drawer.Content>
        <Drawer.Footer>
          <button type="button">Apply</button>
        </Drawer.Footer>
      </Drawer>,
    );

    expect(screen.getByRole("dialog")).toHaveAttribute("aria-modal", "true");
    expect(screen.getByText("Navigation")).toBeInTheDocument();
    expect(screen.getByText("Drawer body items")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Close drawer" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("closes on Escape and backdrop click unless closeDisabled is true", () => {
    const onClose = vi.fn();
    const { rerender } = render(
      <Drawer open onClose={onClose}>
        <Drawer.Header>
          <Drawer.Title>Filters</Drawer.Title>
        </Drawer.Header>
      </Drawer>,
    );

    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);

    const dialog = screen.getByRole("dialog");
    const backdrop = dialog.previousElementSibling;
    if (backdrop) {
      fireEvent.click(backdrop);
    }
    expect(onClose).toHaveBeenCalledTimes(2);

    onClose.mockClear();
    rerender(
      <Drawer open closeDisabled onClose={onClose}>
        <Drawer.Header>
          <Drawer.Title>Syncing...</Drawer.Title>
        </Drawer.Header>
      </Drawer>,
    );

    expect(screen.getByRole("button", { name: "Close drawer" })).toBeDisabled();
    fireEvent.keyDown(document, { key: "Escape" });
    if (backdrop) {
      fireEvent.click(backdrop);
    }
    fireEvent.click(screen.getByRole("button", { name: "Close drawer" }));
    expect(onClose).not.toHaveBeenCalled();
  });

  it("maintains ref-counted body scroll lock across Drawer and AlertDialog", () => {
    function NestedDrawerAlert() {
      const [drawerOpen, setDrawerOpen] = useState(true);
      const [alertOpen, setAlertOpen] = useState(true);

      return (
        <>
          <button type="button" onClick={() => setAlertOpen(false)}>
            Close alert
          </button>
          <button type="button" onClick={() => setDrawerOpen(false)}>
            Close drawer panel
          </button>
          <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)}>
            <Drawer.Header>
              <Drawer.Title>Outer Drawer</Drawer.Title>
            </Drawer.Header>
          </Drawer>
          <AlertDialog
            open={alertOpen}
            onClose={() => setAlertOpen(false)}
            onConfirm={() => setAlertOpen(false)}
            title="Reset filters?"
            description="All custom filter rules will be cleared."
          />
        </>
      );
    }

    render(<NestedDrawerAlert />);
    expect(document.body.style.overflow).toBe("hidden");

    fireEvent.click(screen.getByRole("button", { name: "Close alert" }));
    expect(document.body.style.overflow).toBe("hidden");

    fireEvent.click(screen.getByRole("button", { name: "Close drawer panel" }));
    expect(document.body.style.overflow).toBe("");
  });

  it("freezes children during exit animation when state resets on close", () => {
    vi.useFakeTimers();

    const { rerender } = render(
      <Drawer open onClose={() => {}}>
        <Drawer.Header>
          <Drawer.Title>Deployment #9812</Drawer.Title>
        </Drawer.Header>
      </Drawer>,
    );

    expect(screen.getByText("Deployment #9812")).toBeInTheDocument();

    rerender(
      <Drawer open={false} onClose={() => {}}>
        {null}
      </Drawer>,
    );

    // Still mounted during 300ms exit animation with frozen children intact
    expect(screen.getByText("Deployment #9812")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(320);
    });

    expect(screen.queryByText("Deployment #9812")).not.toBeInTheDocument();
  });
});
