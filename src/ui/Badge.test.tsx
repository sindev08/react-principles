import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Badge, type BadgeVariant } from "./Badge";

describe("Badge", () => {
  it("renders children with default variant and md size", () => {
    render(<Badge>Active</Badge>);
    const badge = screen.getByText("Active");
    expect(badge).toHaveClass("bg-slate-100", "text-xs", "px-2.5");
  });

  it("renders semantic variants and sizes", () => {
    const { rerender } = render(
      <Badge variant="success" size="sm">
        Online
      </Badge>,
    );
    expect(screen.getByText("Online")).toHaveClass(
      "bg-green-100",
      "text-[10px]",
      "gap-1",
    );

    rerender(
      <Badge variant="error" size="lg">
        Failed
      </Badge>,
    );
    expect(screen.getByText("Failed")).toHaveClass(
      "bg-red-100",
      "text-sm",
      "gap-1.5",
    );
  });

  it("renders a variant-matched indicator dot when dot is true", () => {
    const cases: Array<{ variant: BadgeVariant; dotClass: string }> = [
      { variant: "default", dotClass: "bg-slate-500" },
      { variant: "success", dotClass: "bg-green-500" },
      { variant: "warning", dotClass: "bg-amber-500" },
      { variant: "error", dotClass: "bg-red-500" },
      { variant: "info", dotClass: "bg-blue-500" },
      { variant: "outline", dotClass: "bg-slate-500" },
    ];

    for (const entry of cases) {
      const { container, unmount } = render(
        <Badge variant={entry.variant} dot>
          {entry.variant}
        </Badge>,
      );
      const dot = container.querySelector(`[data-badge-dot="${entry.variant}"]`);
      expect(dot).toBeInTheDocument();
      expect(dot).toHaveClass(entry.dotClass);
      unmount();
    }
  });

  it("renders optional icon with flex gap spacing", () => {
    const { container } = render(
      <Badge
        variant="info"
        icon={
          <svg viewBox="0 0 16 16" fill="none" data-testid="badge-svg">
            <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="2" />
          </svg>
        }
      >
        Syncing
      </Badge>,
    );

    const badge = screen.getByText("Syncing");
    expect(badge).toHaveClass("inline-flex", "items-center", "gap-1.5");
    expect(container.querySelector('[data-testid="badge-svg"]')).toBeInTheDocument();
  });
});
