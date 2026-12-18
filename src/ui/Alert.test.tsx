import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Alert } from "./Alert";

describe("Alert", () => {
  it("enables icon, inline layout, and dismiss button by default", () => {
    const onDismiss = vi.fn();

    render(
      <Alert variant="warning" onDismiss={onDismiss}>
        <Alert.Title>Unsaved changes</Alert.Title>
        <Alert.Description>Review pending edits before deploying.</Alert.Description>
        <Alert.Footer>
          <Alert.Action>Review</Alert.Action>
        </Alert.Footer>
      </Alert>,
    );

    const alert = screen.getByRole("alert");
    expect(alert).toHaveClass("items-center");
    expect(alert.querySelector("svg")).toBeInTheDocument();
    expect(screen.getByText("Unsaved changes")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Dismiss alert" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("supports sm/md/lg sizes and opting out of inline, icon, and dismissible", () => {
    const { rerender } = render(
      <Alert
        variant="info"
        size="sm"
        inline={false}
        showIcon={false}
        dismissible={false}
      >
        Trial ends in 7 days.
      </Alert>,
    );

    const alert = screen.getByRole("alert");
    expect(alert).toHaveClass("px-3", "py-2.5", "items-start");
    expect(alert.querySelector("svg")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Dismiss alert" }),
    ).not.toBeInTheDocument();

    rerender(
      <Alert variant="success" size="lg" inline={false}>
        Deployment completed.
      </Alert>,
    );
    expect(screen.getByRole("alert")).toHaveClass("p-5", "items-start");
  });

  it("fires Alert.Action click handler", () => {
    const onAction = vi.fn();

    render(
      <Alert variant="info">
        <Alert.Title>New release</Alert.Title>
        <Alert.Footer>
          <Alert.Action onClick={onAction}>Update</Alert.Action>
        </Alert.Footer>
      </Alert>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Update" }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });
});
