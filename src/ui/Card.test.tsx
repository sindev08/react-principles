import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Card } from "./Card";

describe("Card", () => {
  it("renders compound sections with default md spacing when size is omitted", () => {
    render(
      <Card data-testid="card-root">
        <Card.Header data-testid="card-header">
          <Card.Title>Overview</Card.Title>
          <Card.Description>Summary metrics</Card.Description>
        </Card.Header>
        <Card.Content data-testid="card-content">Body</Card.Content>
        <Card.Footer data-testid="card-footer">Actions</Card.Footer>
      </Card>,
    );

    expect(screen.getByTestId("card-root")).toHaveClass("bg-white", "rounded-xl");
    expect(screen.getByTestId("card-header")).toHaveClass("p-6", "pb-4");
    expect(screen.getByTestId("card-content")).toHaveClass("px-6", "pb-4");
    expect(screen.getByTestId("card-footer")).toHaveClass("px-6", "pb-6");
    expect(screen.getByText("Overview").tagName).toBe("H3");
    expect(screen.getByText("Summary metrics")).toBeInTheDocument();
  });

  it("supports sm and lg density sizes through context", () => {
    const { rerender } = render(
      <Card size="sm">
        <Card.Header data-testid="card-header">Header</Card.Header>
        <Card.Content data-testid="card-content">Content</Card.Content>
        <Card.Footer data-testid="card-footer">Footer</Card.Footer>
      </Card>,
    );

    expect(screen.getByTestId("card-header")).toHaveClass("p-4", "pb-2.5");
    expect(screen.getByTestId("card-content")).toHaveClass("px-4", "pb-3");
    expect(screen.getByTestId("card-footer")).toHaveClass("px-4", "pb-4");

    rerender(
      <Card size="lg">
        <Card.Header data-testid="card-header">Header</Card.Header>
        <Card.Content data-testid="card-content">Content</Card.Content>
        <Card.Footer data-testid="card-footer">Footer</Card.Footer>
      </Card>,
    );

    expect(screen.getByTestId("card-header")).toHaveClass("p-8", "pb-5");
    expect(screen.getByTestId("card-content")).toHaveClass("px-8", "pb-5");
    expect(screen.getByTestId("card-footer")).toHaveClass("px-8", "pb-8");
  });

  it("applies glass and interactive variant styling", () => {
    const { rerender } = render(
      <Card variant="glass" data-testid="card-root">
        Glass
      </Card>,
    );
    expect(screen.getByTestId("card-root")).toHaveClass(
      "backdrop-blur-md",
      "bg-white/80",
    );

    rerender(
      <Card variant="interactive" data-testid="card-root">
        Interactive
      </Card>,
    );
    const card = screen.getByTestId("card-root");
    expect(card).toHaveClass("cursor-pointer", "hover:-translate-y-0.5");
    // Without onClick, interactive variant does not add role="button"
    expect(card).not.toHaveAttribute("role", "button");
  });

  it("adds keyboard accessibility when onClick is passed", () => {
    const onClick = vi.fn();

    render(
      <Card variant="interactive" onClick={onClick}>
        <Card.Header>
          <Card.Title>Clickable Card</Card.Title>
        </Card.Header>
      </Card>,
    );

    const cardBtn = screen.getByRole("button", { name: /Clickable Card/i });
    expect(cardBtn).toHaveAttribute("tabindex", "0");

    fireEvent.click(cardBtn);
    expect(onClick).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(cardBtn, { key: "Enter" });
    expect(onClick).toHaveBeenCalledTimes(2);

    fireEvent.keyDown(cardBtn, { key: " " });
    expect(onClick).toHaveBeenCalledTimes(3);
  });
});
