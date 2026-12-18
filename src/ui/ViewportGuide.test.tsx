import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ViewportGuide } from "./ViewportGuide";

describe("ViewportGuide", () => {
  it("renders children inside aspect-ratio frame with rule-of-thirds grid", () => {
    const { container } = render(
      <ViewportGuide aspectRatio="9/16" size="md" showGrid>
        <div>Canvas Content</div>
      </ViewportGuide>,
    );

    expect(screen.getByText("Canvas Content")).toBeInTheDocument();
    expect(screen.getByTestId("viewport-grid-overlay")).toBeInTheDocument();
    expect(screen.queryByTestId("viewport-safe-zones")).not.toBeInTheDocument();
    expect(container.firstChild).toHaveClass("aspect-[9/16]", "max-w-[340px]");
  });

  it("renders social safe zones for vertical formats and title-safe area for landscape", () => {
    const { rerender } = render(
      <ViewportGuide aspectRatio="9/16" showSafeZones safeZoneLabels />,
    );

    expect(screen.getByTestId("viewport-safe-zones")).toBeInTheDocument();
    expect(screen.getByText("Top Safe Margin")).toBeInTheDocument();
    expect(screen.getByText("Action Rail")).toBeInTheDocument();
    expect(screen.getByText("Bottom Safe Margin")).toBeInTheDocument();

    rerender(<ViewportGuide aspectRatio="16/9" showSafeZones safeZoneLabels={false} />);
    expect(screen.getByTestId("viewport-safe-zones")).toBeInTheDocument();
    expect(screen.queryByText("Title-Safe Area")).not.toBeInTheDocument();

    rerender(<ViewportGuide aspectRatio="16/9" showSafeZones safeZoneLabels />);
    expect(screen.getByText("Title-Safe Area")).toBeInTheDocument();
  });

  it("supports interactive toolbar toggles and zoom transform", () => {
    const onShowGridChange = vi.fn();
    const onShowSafeZonesChange = vi.fn();

    render(
      <ViewportGuide
        aspectRatio="1/1"
        showGrid
        showSafeZones={false}
        zoom={1.25}
        toolbar
        onShowGridChange={onShowGridChange}
        onShowSafeZonesChange={onShowSafeZonesChange}
      />,
    );

    expect(screen.getByTestId("viewport-stage")).toHaveStyle({ transform: "scale(1.25)" });

    const gridBtn = screen.getByRole("button", { name: "Grid" });
    const safeBtn = screen.getByRole("button", { name: "Safe Zones" });

    expect(gridBtn).toHaveAttribute("aria-pressed", "true");
    expect(safeBtn).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(gridBtn);
    expect(onShowGridChange).toHaveBeenCalledWith(false);
    expect(screen.queryByTestId("viewport-grid-overlay")).not.toBeInTheDocument();

    fireEvent.click(safeBtn);
    expect(onShowSafeZonesChange).toHaveBeenCalledWith(true);
    expect(screen.getByTestId("viewport-safe-zones")).toBeInTheDocument();
  });
});
