import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Progress } from "./Progress";

describe("Progress", () => {
  it("preserves compact progressbar root wrapper when label and showValue are omitted", () => {
    const { container } = render(<Progress value={60} className="mb-4" />);
    const bar = screen.getByRole("progressbar");

    expect(container.firstChild).toBe(bar);
    expect(bar).toHaveClass("h-2", "mb-4");
    expect(bar).toHaveAttribute("aria-valuenow", "60");
    expect(bar).toHaveAttribute("aria-valuemin", "0");
    expect(bar).toHaveAttribute("aria-valuemax", "100");
  });

  it("clamps values outside [0, max] and supports custom max", () => {
    const { rerender } = render(<Progress value={150} max={100} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      "100",
    );

    rerender(<Progress value={3} max={5} showValue />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "3");
    expect(screen.getByText("60%")).toBeInTheDocument();
  });

  it("renders variants and sizes accurately", () => {
    const { rerender } = render(
      <Progress value={80} variant="success" size="sm" />,
    );
    let bar = screen.getByRole("progressbar");
    expect(bar).toHaveClass("h-1.5");
    expect(bar.firstChild).toHaveClass("bg-emerald-500");

    rerender(<Progress value={45} variant="warning" size="md" />);
    bar = screen.getByRole("progressbar");
    expect(bar).toHaveClass("h-2");
    expect(bar.firstChild).toHaveClass("bg-amber-500");

    rerender(<Progress value={25} variant="error" size="lg" />);
    bar = screen.getByRole("progressbar");
    expect(bar).toHaveClass("h-3");
    expect(bar.firstChild).toHaveClass("bg-red-500");
  });

  it("renders label row, custom valueLabel, and attaches aria-label fallback", () => {
    const { rerender } = render(
      <Progress
        value={3}
        max={5}
        label="Monthly Target"
        showValue
        valueLabel="3 / 5 Posts"
      />,
    );

    expect(screen.getByText("Monthly Target")).toBeInTheDocument();
    expect(screen.getByText("3 / 5 Posts")).toBeInTheDocument();

    const bar = screen.getByRole("progressbar");
    expect(bar).toHaveAttribute("aria-label", "Monthly Target");
    expect(bar).toHaveAttribute("aria-valuetext", "3 / 5 Posts");

    rerender(
      <Progress
        value={50}
        label="Upload"
        aria-label="Custom Upload Progress"
      />,
    );
    expect(screen.getByRole("progressbar")).toHaveAttribute(
      "aria-label",
      "Custom Upload Progress",
    );
  });
});
