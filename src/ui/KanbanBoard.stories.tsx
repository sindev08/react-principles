import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import {
  KanbanBoard,
  type KanbanColumn,
  type KanbanItem,
} from "./KanbanBoard";
import { StorySurface } from "./storybook-utils";

const SAMPLE_COLUMNS: KanbanColumn[] = [
  {
    id: "backlog",
    title: "Backlog",
    color: "slate",
    description: "Queued ideas & specs",
  },
  {
    id: "in-progress",
    title: "In Progress",
    color: "amber",
    description: "Active engineering",
  },
  {
    id: "review",
    title: "Review",
    color: "violet",
    description: "QA & design sign-off",
  },
  {
    id: "done",
    title: "Shipped",
    color: "emerald",
    description: "Released to main",
  },
];

const INITIAL_ITEMS: KanbanItem[] = [
  {
    id: "1",
    columnId: "backlog",
    title: "Define CLI registry schema",
    description: "Sync exported UI Kit templates with metadata tags.",
    priority: "medium",
    tags: ["CLI", "DX"],
    assignee: { name: "Singgih" },
    meta: "Oct 18",
  },
  {
    id: "2",
    columnId: "backlog",
    title: "Write cookbook recipe for TanStack Query",
    priority: "low",
    tags: ["Docs"],
    assignee: { name: "Kiki" },
  },
  {
    id: "3",
    columnId: "in-progress",
    title: "Implement KanbanBoard drag & drop",
    description: "Native HTML5 DnD with accessible keyboard & button fallbacks.",
    priority: "urgent",
    tags: ["UI Kit", "A11y"],
    assignee: { name: "Oyen" },
    meta: "Today",
  },
  {
    id: "4",
    columnId: "review",
    title: "EventCalendar responsive grid",
    priority: "high",
    tags: ["UI Kit"],
    assignee: { name: "Bubu" },
    meta: "PR #42",
  },
  {
    id: "5",
    columnId: "done",
    title: "CodeBlock syntax tokenizer",
    priority: "medium",
    tags: ["Zero-dep"],
    assignee: { name: "Pompom" },
    meta: "v1.4",
  },
];

const meta = {
  title: "UI/KanbanBoard",
  component: KanbanBoard,
  args: {
    columns: SAMPLE_COLUMNS,
    items: INITIAL_ITEMS,
  },
} satisfies Meta<typeof KanbanBoard>;

export default meta;
type Story = StoryObj<typeof meta>;

function InteractiveBoard() {
  const [items, setItems] = useState<KanbanItem[]>(INITIAL_ITEMS);

  const handleMoveItem = (
    itemId: string,
    toColumnId: string,
    toIndex?: number,
  ) => {
    setItems((prev) => {
      const moving = prev.find((item) => item.id === itemId);
      if (!moving) return prev;
      const without = prev.filter((item) => item.id !== itemId);
      const updated = { ...moving, columnId: toColumnId };

      if (toIndex === undefined) {
        return [...without, updated];
      }

      const targetColumnItems = without.filter(
        (item) => item.columnId === toColumnId,
      );
      const otherItems = without.filter((item) => item.columnId !== toColumnId);
      const clampedIndex = Math.max(
        0,
        Math.min(toIndex, targetColumnItems.length),
      );
      targetColumnItems.splice(clampedIndex, 0, updated);
      return [...otherItems, ...targetColumnItems];
    });
  };

  const handleAddItem = (columnId: string) => {
    const id = String(Date.now());
    setItems((prev) => [
      ...prev,
      {
        id,
        columnId,
        title: `New task #${prev.length + 1}`,
        priority: "medium",
        tags: ["New"],
      },
    ]);
  };

  return (
    <StorySurface className="w-full max-w-5xl">
      <KanbanBoard
        columns={SAMPLE_COLUMNS}
        items={items}
        onMoveItem={handleMoveItem}
        onAddItem={handleAddItem}
      />
    </StorySurface>
  );
}

export const Default: Story = {
  render: () => <InteractiveBoard />,
};

export const Compact: Story = {
  render: () => (
    <StorySurface className="w-full max-w-4xl">
      <KanbanBoard
        columns={SAMPLE_COLUMNS.slice(0, 3)}
        items={INITIAL_ITEMS}
        size="sm"
      />
    </StorySurface>
  ),
};
