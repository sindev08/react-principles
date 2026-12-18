import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Filmstrip, type FilmstripItem } from "./Filmstrip";
import { StorySurface } from "./storybook-utils";

function makeThumb(label: string, fromHex: string, toHex: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180" viewBox="0 0 320 180">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${fromHex}" />
        <stop offset="100%" stop-color="${toHex}" />
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#g)" />
    <text x="20" y="98" fill="#ffffff" font-family="system-ui, sans-serif" font-size="22" font-weight="700">${label}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const INITIAL_ITEMS: FilmstripItem[] = [
  { id: "1", label: "Intro Hook", badge: "00:00", thumbnail: makeThumb("01 Hook", "#312e81", "#4f46e5") },
  { id: "2", label: "Problem", badge: "00:04", thumbnail: makeThumb("02 Context", "#0f172a", "#0284c7") },
  { id: "3", label: "Solution", badge: "00:09", thumbnail: makeThumb("03 Solution", "#064e3b", "#0d9488") },
  { id: "4", label: "Outro CTA", badge: "00:15", thumbnail: makeThumb("04 Closing", "#4c1d95", "#9333ea") },
];

const meta = {
  title: "UI/Filmstrip",
  component: Filmstrip,
  args: {
    items: INITIAL_ITEMS,
  },
} satisfies Meta<typeof Filmstrip>;

export default meta;
type Story = StoryObj<typeof meta>;

function InteractiveFilmstripDemo({
  orientation = "horizontal",
  aspectRatio = "16/9",
}: {
  orientation?: "horizontal" | "vertical";
  aspectRatio?: "16/9" | "9/16" | "1/1" | "4/5";
}) {
  const [items, setItems] = useState(INITIAL_ITEMS);
  const [activeId, setActiveId] = useState("1");

  const handleReorder = (from: number, to: number) => {
    setItems((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      if (moved) next.splice(to, 0, moved);
      return next;
    });
  };

  const handleAdd = () => {
    const nextNum = items.length + 1;
    const id = String(Date.now());
    setItems((prev) => [
      ...prev,
      {
        id,
        label: `Scene ${nextNum}`,
        badge: `00:${String(nextNum * 4).padStart(2, "0")}`,
        thumbnail: makeThumb(`0${nextNum} Scene`, "#1e293b", "#475569"),
      },
    ]);
    setActiveId(id);
  };

  const handleRemove = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <StorySurface className={orientation === "horizontal" ? "w-[640px]" : "w-[260px]"}>
      <Filmstrip
        items={items}
        activeId={activeId}
        onSelect={setActiveId}
        onReorder={handleReorder}
        onAdd={handleAdd}
        onRemove={handleRemove}
        orientation={orientation}
        aspectRatio={aspectRatio}
      />
    </StorySurface>
  );
}

export const Default: Story = {
  render: () => <InteractiveFilmstripDemo />,
};

export const VerticalPortrait: Story = {
  render: () => <InteractiveFilmstripDemo orientation="vertical" aspectRatio="4/5" />,
};
