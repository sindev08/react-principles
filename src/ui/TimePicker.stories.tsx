import type { Meta, StoryObj } from "@storybook/react";
import { TimePicker } from "./TimePicker";
import { StorySurface } from "./storybook-utils";

const meta = {
  title: "UI/TimePicker",
  component: TimePicker,
  args: {
    label: "Deployment time",
    description: "Type HH:mm directly on desktop or pick from the popover.",
    defaultValue: "09:30",
  },
  render: (args) => (
    <StorySurface className="w-[360px]">
      <TimePicker {...args} />
    </StorySurface>
  ),
} satisfies Meta<typeof TimePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const TwelveHourFormat: Story = {
  args: {
    label: "Meeting start",
    description: "12-hour display with stacked AM/PM selector.",
    format: "12h",
    defaultValue: "14:30",
  },
};

export const MinimalNoPresets: Story = {
  args: {
    label: "Start time",
    description: "Pure digital dial without quick preset pills.",
    presets: [],
    defaultValue: "14:25",
  },
};

export const QuarterHourSteps: Story = {
  args: {
    label: "Slot start",
    minuteStep: 15,
    presets: ["09:00", "12:00", "15:00", "18:00"],
    defaultValue: "12:00",
  },
};

export const Sizes: Story = {
  render: () => (
    <StorySurface className="grid w-[360px] gap-4">
      <TimePicker size="sm" label="Small" defaultValue="08:00" />
      <TimePicker size="md" label="Medium" defaultValue="12:30" />
      <TimePicker size="lg" label="Large" defaultValue="17:45" />
    </StorySurface>
  ),
};

export const ErrorState: Story = {
  args: {
    label: "Cutoff time",
    defaultValue: undefined,
    error: "Cutoff time is required.",
  },
};
