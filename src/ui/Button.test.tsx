import Link from "next/link";
import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import { describe, expect, it } from "vitest";
import { Button } from "./Button";

describe("Button", () => {
  it("renders a link child with button styles when asChild is enabled", () => {
    render(
      <Button asChild variant="ghost" size="sm">
        <Link href="https://storybook.reactprinciples.dev">Open in Storybook</Link>
      </Button>,
    );

    const link = screen.getByRole("link", { name: "Open in Storybook" });

    expect(link).toHaveAttribute("href", "https://storybook.reactprinciples.dev");
    expect(link).toHaveClass("inline-flex", "rounded-lg", "text-xs", "px-3", "py-1.5");
  });

  it("forwards ref and applies new success/link variants and xs/icon sizes", () => {
    const ref = createRef<HTMLButtonElement>();

    const { rerender } = render(
      <Button ref={ref} variant="success" size="xs">
        Approve
      </Button>,
    );

    const button = screen.getByRole("button", { name: "Approve" });
    expect(ref.current).toBe(button);
    expect(button).toHaveClass("bg-emerald-600", "h-6", "px-2.5", "active:translate-y-px");

    rerender(
      <Button variant="link" size="md">
        Read docs
      </Button>,
    );

    const linkButton = screen.getByRole("button", { name: "Read docs" });
    expect(linkButton).toHaveClass("text-primary", "underline-offset-4");
    expect(linkButton).not.toHaveClass("active:translate-y-px");

    rerender(
      <Button size="icon-sm" aria-label="Add item">
        <svg viewBox="0 0 16 16" />
      </Button>,
    );

    const iconBtn = screen.getByRole("button", { name: "Add item" });
    expect(iconBtn).toHaveClass("h-7", "w-7", "p-0");
  });

  it("disables interaction and renders spinner when isLoading is true", () => {
    render(<Button isLoading>Saving</Button>);

    const btn = screen.getByRole("button", { name: "Saving" });
    expect(btn).toBeDisabled();
    expect(btn.querySelector("svg.animate-spin")).toBeInTheDocument();
  });
});
