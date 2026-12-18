import type { Meta, StoryObj } from "@storybook/react";
import { Alert } from "./Alert";
import { Button } from "./Button";
import { StorySurface } from "./storybook-utils";

const meta = {
  title: "UI/Alert",
  component: Alert,
  args: {
    variant: "default",
  },
  render: (args) => (
    <StorySurface className="w-[420px]">
      <Alert {...args}>
        <Alert.Title>Release window updated</Alert.Title>
        <Alert.Description>
          Storybook is now available for local visual QA and component review.
        </Alert.Description>
        <Alert.Footer>
          <Alert.Action>View docs</Alert.Action>
        </Alert.Footer>
      </Alert>
    </StorySurface>
  ),
} satisfies Meta<typeof Alert>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Variants: Story = {
  render: () => (
    <StorySurface className="grid w-[480px] gap-4">
      {(["default", "success", "warning", "error", "info"] as const).map((variant) => (
        <Alert key={variant} variant={variant}>
          <Alert.Title>{variant[0]?.toUpperCase()}{variant.slice(1)} alert</Alert.Title>
          <Alert.Description>Consistent feedback styles across the UI kit.</Alert.Description>
        </Alert>
      ))}
    </StorySurface>
  ),
};

export const CalloutStacked: Story = {
  render: () => (
    <StorySurface className="w-[420px]">
      <Alert variant="info" inline={false}>
        <Alert.Title>Need a follow-up review?</Alert.Title>
        <Alert.Description>
          Switch inline to false for stacked multi-line callouts with footer actions.
        </Alert.Description>
        <Alert.Footer>
          <Button size="sm">Open PR</Button>
          <Button size="sm" variant="ghost">
            Dismiss
          </Button>
        </Alert.Footer>
      </Alert>
    </StorySurface>
  ),
};

export const InlineCompact: Story = {
  render: () => (
    <StorySurface className="w-[520px] space-y-3">
      <Alert variant="info" size="sm">
        <span className="text-xs font-medium">New CLI v1.2 is available.</span>
        <Alert.Footer>
          <Alert.Action className="px-2 py-1">Update</Alert.Action>
        </Alert.Footer>
      </Alert>
      <Alert variant="success" size="sm">
        <span className="text-xs font-medium">All checks passed on main.</span>
      </Alert>
    </StorySurface>
  ),
};
