import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Filmstrip, type FilmstripItem } from "./Filmstrip";

const ITEMS: FilmstripItem[] = [
  { id: "s1", label: "Hook", badge: "01" },
  { id: "s2", label: "Problem", badge: "02" },
  { id: "s3", label: "Disabled Slide", disabled: true },
  { id: "s4", label: "Solution", badge: "04" },
];

describe("Filmstrip", () => {
  it("renders items, highlights active item with ring-2 ring-primary, and handles selection", () => {
    const onSelect = vi.fn();
    render(<Filmstrip items={ITEMS} defaultActiveId="s1" onSelect={onSelect} />);

    const first = screen.getByRole("option", { name: /Hook/ });
    const second = screen.getByRole("option", { name: /Problem/ });

    expect(first).toHaveAttribute("aria-selected", "true");
    expect(first).toHaveClass("ring-2", "ring-primary");
    expect(second).toHaveAttribute("aria-selected", "false");

    fireEvent.click(second);
    expect(onSelect).toHaveBeenCalledWith("s2");
    expect(second).toHaveAttribute("aria-selected", "true");
  });

  it("supports keyboard navigation skipping disabled items in horizontal and vertical modes", () => {
    const onSelect = vi.fn();
    const { rerender } = render(
      <Filmstrip items={ITEMS} defaultActiveId="s2" onSelect={onSelect} orientation="horizontal" />,
    );

    const second = screen.getByRole("option", { name: /Problem/ });
    fireEvent.keyDown(second, { key: "ArrowRight" });
    // Skips disabled s3 and lands on s4
    expect(onSelect).toHaveBeenCalledWith("s4");

    onSelect.mockClear();
    rerender(
      <Filmstrip items={ITEMS} activeId="s4" onSelect={onSelect} orientation="vertical" />,
    );
    const fourth = screen.getByRole("option", { name: /Solution/ });
    fireEvent.keyDown(fourth, { key: "ArrowUp" });
    expect(onSelect).toHaveBeenCalledWith("s2");
  });

  it("supports drag-and-drop reorder, add button, and remove button", () => {
    const onReorder = vi.fn();
    const onAdd = vi.fn();
    const onRemove = vi.fn();

    render(
      <Filmstrip
        items={ITEMS}
        onReorder={onReorder}
        onAdd={onAdd}
        onRemove={onRemove}
        aspectRatio="4/5"
        size="lg"
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Add item" }));
    expect(onAdd).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Remove Hook" }));
    expect(onRemove).toHaveBeenCalledWith("s1");

    const firstWrapper = screen.getByRole("option", { name: /Hook/ }).parentElement;
    const fourthWrapper = screen.getByRole("option", { name: /Solution/ }).parentElement;
    expect(firstWrapper).toHaveAttribute("draggable", "true");

    const dataTransfer = {
      effectAllowed: "move",
      dropEffect: "move",
      setData: vi.fn(),
      getData: vi.fn().mockReturnValue("0"),
    };

    if (firstWrapper && fourthWrapper) {
      fireEvent.dragStart(firstWrapper, { dataTransfer });
      fireEvent.dragOver(fourthWrapper, { dataTransfer });
      fireEvent.drop(fourthWrapper, { dataTransfer });
    }

    expect(onReorder).toHaveBeenCalledWith(0, 3);
  });
});
