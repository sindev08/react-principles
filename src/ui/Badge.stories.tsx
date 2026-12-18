import type { Meta, StoryObj } from "@storybook/react";
import { Badge } from "./Badge";
import { StorySurface } from "./storybook-utils";

function SparkIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M8 1.75L9.5 6.5L14.25 8L9.5 9.5L8 14.25L6.5 9.5L1.75 8L6.5 6.5L8 1.75Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const meta = {
  title: "UI/Badge",
  component: Badge,
  args: {
    children: "Early access",
    variant: "default",
    size: "md",
  },
  render: (args) => (
    <StorySurface className="flex items-center gap-3">
      <Badge {...args} />
    </StorySurface>
  ),
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Variants: Story = {
  render: () => (
    <StorySurface className="flex flex-wrap items-center gap-3">
      <Badge>Default</Badge>
      <Badge variant="success">Success</Badge>
      <Badge variant="warning">Warning</Badge>
      <Badge variant="error">Error</Badge>
      <Badge variant="info">Info</Badge>
      <Badge variant="outline">Outline</Badge>
    </StorySurface>
  ),
};

export const Sizes: Story = {
  render: () => (
    <StorySurface className="flex flex-wrap items-center gap-3">
      <Badge size="sm">Small</Badge>
      <Badge size="md">Medium</Badge>
      <Badge size="lg">Large</Badge>
    </StorySurface>
  ),
};

export const WithDotAndIcon: Story = {
  render: () => (
    <StorySurface className="flex flex-wrap items-center gap-3">
      <Badge variant="success" dot>
        Live
      </Badge>
      <Badge variant="warning" dot>
        Queued
      </Badge>
      <Badge variant="error" dot>
        Degraded
      </Badge>
      <Badge variant="info" icon={<SparkIcon />}>
        AI Enhanced
      </Badge>
      <Badge variant="outline" dot icon={<SparkIcon />}>
        Pipeline Ready
      </Badge>
    </StorySurface>
  ),
};
