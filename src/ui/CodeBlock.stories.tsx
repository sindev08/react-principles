import type { Meta, StoryObj } from "@storybook/react";
import { CodeBlock } from "./CodeBlock";
import { StorySurface } from "./storybook-utils";

const SAMPLE_TSX = `import { useState } from "react";
import { Button } from "@/ui/Button";

export function CounterCard({ initial = 0 }: { initial?: number }) {
  const [count, setCount] = useState(initial);

  // Increment counter safely
  return (
    <div className="rounded-xl border p-4">
      <p className="text-sm font-medium">Count: {count}</p>
      <Button onClick={() => setCount((c) => c + 1)}>Increment</Button>
    </div>
  );
}`;

const LONG_JSON = JSON.stringify(
  {
    name: "react-principles",
    version: "1.4.0",
    private: false,
    scripts: {
      dev: "next dev -p 3001",
      build: "next build",
      lint: "eslint .",
      test: "vitest run",
      typecheck: "tsc --noEmit",
    },
    tokens: {
      primary: "#3b82f6",
      surfaceLight: "#ffffff",
      surfaceDark: "#161b22",
      borderDark: "#1f2937",
    },
  },
  null,
  2,
);

const meta = {
  title: "UI/CodeBlock",
  component: CodeBlock,
  args: {
    code: SAMPLE_TSX,
    language: "tsx",
    filename: "CounterCard.tsx",
    showLineNumbers: true,
    highlightLines: [5, 11],
  },
  render: (args) => (
    <StorySurface className="w-full max-w-2xl">
      <CodeBlock {...args} />
    </StorySurface>
  ),
} satisfies Meta<typeof CodeBlock>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const CollapsibleJson: Story = {
  args: {
    code: LONG_JSON,
    language: "json",
    filename: "package.json",
    showLineNumbers: true,
    highlightLines: [2, 3],
    maxLines: 8,
    collapsible: true,
  },
};

export const BashCompact: Story = {
  args: {
    code: "# Install component via CLI\nnpx react-principles add code-block\npnpm test",
    language: "bash",
    filename: "terminal",
    showLineNumbers: false,
    highlightLines: undefined,
    size: "sm",
  },
};
