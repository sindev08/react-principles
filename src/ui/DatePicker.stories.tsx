import type { Meta, StoryObj } from "@storybook/react";
import { DatePicker } from "./DatePicker";
import { StorySurface } from "./storybook-utils";

const meta = {
  title: "UI/DatePicker",
  component: DatePicker,
  args: {
    label: "Release date",
    description: "Pick a date for the next component publish.",
    defaultValue: "2026-04-10",
  },
  render: (args) => (
    <StorySurface className="w-[360px]">
      <DatePicker {...args} />
    </StorySurface>
  ),
} satisfies Meta<typeof DatePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ErrorState: Story = {
  args: {
    label: "Publish window",
    error: "Please choose a valid date in the future.",
  },
};

export const RangeMode: Story = {
  args: {
    label: "Date range",
    description: "Select a start and end date.",
    mode: "range",
    defaultValue: undefined,
    placeholder: "Select a range",
  },
};

export const MultipleMode: Story = {
  args: {
    label: "Maintenance days",
    description: "Pick one or more scheduled windows.",
    mode: "multiple",
    defaultValue: undefined,
    placeholder: "Select dates",
  },
};

export const MondayFirstBirthdate: Story = {
  args: {
    label: "Date of birth",
    description: "Click the month or year header pill to jump quickly.",
    defaultValue: "1996-08-17",
    fromYear: 1940,
    toYear: new Date().getFullYear(),
    weekStartsOn: 1,
  },
};

export const Placeholder: Story = {
  args: {
    label: "Due date",
    defaultValue: undefined,
    placeholder: "Choose a due date",
  },
};

export const Sizes: Story = {
  render: () => (
    <StorySurface className="grid w-[360px] gap-4">
      <DatePicker size="sm" label="Small" defaultValue="2026-04-10" />
      <DatePicker size="md" label="Medium" defaultValue="2026-04-10" />
      <DatePicker size="lg" label="Large" defaultValue="2026-04-10" />
    </StorySurface>
  ),
};
