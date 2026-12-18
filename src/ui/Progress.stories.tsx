import type { Meta, StoryObj } from "@storybook/react";
import { Progress } from "./Progress";
import { StorySurface } from "./storybook-utils";

const meta = {
  title: "UI/Progress",
  component: Progress,
  args: {
    value: 64,
    max: 100,
    variant: "default",
    size: "md",
  },
  render: (args) => (
    <StorySurface className="w-[420px]">
      <Progress {...args} />
    </StorySurface>
  ),
} satisfies Meta<typeof Progress>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Milestones: Story = {
  render: () => (
    <StorySurface className="grid w-[420px] gap-4">
      <Progress value={12} label="Initializing" showValue />
      <Progress value={48} variant="warning" label="Behind schedule" showValue />
      <Progress value={92} variant="success" label="On track" showValue />
      <Progress value={25} variant="error" label="At risk" showValue />
    </StorySurface>
  ),
};

export const Sizes: Story = {
  render: () => (
    <StorySurface className="grid w-[420px] gap-4">
      <Progress value={65} size="sm" label="Small (h-1.5)" showValue />
      <Progress value={65} size="md" label="Medium (h-2)" showValue />
      <Progress value={65} size="lg" label="Large (h-3)" showValue />
    </StorySurface>
  ),
};
