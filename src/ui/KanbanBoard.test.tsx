import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  KanbanBoard,
  type KanbanColumn,
  type KanbanItem,
} from "./KanbanBoard";

const COLUMNS: KanbanColumn[] = [
  { id: "todo", title: "To Do", color: "slate" },
  { id: "doing", title: "In Progress", color: "amber" },
  { id: "done", title: "Done", color: "emerald" },
];

const ITEMS: KanbanItem[] = [
  {
    id: "task-1",
    columnId: "todo",
    title: "Design token audit",
    description: "Check dark mode contrast ratios",
    priority: "high",
    tags: ["Design", "A11y"],
    assignee: { name: "Singgih Budi" },
  },
  {
    id: "task-2",
    columnId: "doing",
    title: "Build KanbanBoard primitive",
    priority: "urgent",
    assignee: { name: "Oyen" },
  },
];

describe("KanbanBoard", () => {
  it("renders columns, item counts, empty state, and card metadata", () => {
    render(
      <KanbanBoard
        columns={COLUMNS}
        items={ITEMS}
        emptyColumnText="Nothing shipped yet"
      />,
    );

    expect(screen.getByText("To Do")).toBeInTheDocument();
    expect(screen.getByText("In Progress")).toBeInTheDocument();
    expect(screen.getByText("Done")).toBeInTheDocument();

    expect(screen.getByText("Design token audit")).toBeInTheDocument();
    expect(screen.getByText("High")).toBeInTheDocument();
    expect(screen.getByText("Design")).toBeInTheDocument();
    expect(screen.getByText("SB")).toBeInTheDocument();
    expect(screen.getByText("Nothing shipped yet")).toBeInTheDocument();
  });

  it("fires onAddItem when clicking the column add button", () => {
    const onAddItem = vi.fn();

    render(
      <KanbanBoard
        columns={COLUMNS}
        items={ITEMS}
        onAddItem={onAddItem}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Add item to To Do" }));
    expect(onAddItem).toHaveBeenCalledWith("todo");
  });

  it("fires onItemClick and quick-move buttons call onMoveItem", () => {
    const onItemClick = vi.fn();
    const onMoveItem = vi.fn();

    render(
      <KanbanBoard
        columns={COLUMNS}
        items={ITEMS}
        onItemClick={onItemClick}
        onMoveItem={onMoveItem}
      />,
    );

    fireEvent.click(screen.getByText("Design token audit"));
    expect(onItemClick).toHaveBeenCalledWith(ITEMS[0]);

    fireEvent.click(
      screen.getByRole("button", {
        name: "Move Design token audit to In Progress",
      }),
    );
    expect(onMoveItem).toHaveBeenCalledWith("task-1", "doing");
    expect(onItemClick).toHaveBeenCalledTimes(1);
  });

  it("supports keyboard arrow movement and HTML5 drag-and-drop between columns", () => {
    const onMoveItem = vi.fn();

    render(
      <KanbanBoard
        columns={COLUMNS}
        items={ITEMS}
        onMoveItem={onMoveItem}
      />,
    );

    const card = screen.getByLabelText("Design token audit");
    fireEvent.keyDown(card, { key: "ArrowRight" });
    expect(onMoveItem).toHaveBeenCalledWith("task-1", "doing");

    const dataTransfer = {
      data: {} as Record<string, string>,
      effectAllowed: "move",
      dropEffect: "move",
      setData(key: string, value: string) {
        this.data[key] = value;
      },
      getData(key: string) {
        return this.data[key] ?? "";
      },
    };

    fireEvent.dragStart(card, { dataTransfer });
    const doneColumn = screen.getByTestId("kanban-column-done");
    fireEvent.dragOver(doneColumn, { dataTransfer });
    fireEvent.drop(doneColumn, { dataTransfer });

    expect(onMoveItem).toHaveBeenCalledWith("task-1", "done", 0);
  });

  it("applies size variants and custom renderItem", () => {
    const { rerender } = render(
      <KanbanBoard
        columns={COLUMNS}
        items={ITEMS}
        size="sm"
        showCounts={false}
        renderItem={(item) => <span>Custom: {item.title}</span>}
      />,
    );

    expect(screen.getByTestId("kanban-column-todo")).toHaveClass("w-64");
    expect(screen.getByText("Custom: Design token audit")).toBeInTheDocument();

    rerender(<KanbanBoard columns={COLUMNS} items={ITEMS} size="lg" />);
    expect(screen.getByTestId("kanban-column-todo")).toHaveClass("w-88");
  });
});
