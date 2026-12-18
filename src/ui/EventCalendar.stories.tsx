import type { Meta, StoryObj } from "@storybook/react";
import { EventCalendar, type CalendarEvent } from "./EventCalendar";
import { StorySurface } from "./storybook-utils";

const today = new Date();
const year = today.getFullYear();
const month = today.getMonth();

function makeDay(day: number): Date {
  return new Date(year, month, day);
}

const SAMPLE_EVENTS: CalendarEvent[] = [
  {
    id: "1",
    date: makeDay(3),
    title: "Sprint Planning",
    color: "primary",
    time: "09:30",
  },
  {
    id: "2",
    date: makeDay(8),
    title: "UI Kit v1.4 Release",
    color: "success",
    time: "14:00",
    badge: "Ship",
  },
  {
    id: "3",
    date: makeDay(12),
    title: "Design Critique",
    color: "info",
    time: "11:00",
  },
  {
    id: "4",
    date: makeDay(12),
    title: "Accessibility Audit",
    color: "warning",
    time: "13:30",
  },
  {
    id: "5",
    date: makeDay(12),
    title: "Token Sync",
    color: "neutral",
    time: "16:00",
  },
  {
    id: "6",
    date: makeDay(12),
    title: "Incident Drill",
    color: "error",
    time: "17:30",
  },
  {
    id: "7",
    date: makeDay(19),
    title: "Cookbook Office Hours",
    color: "primary",
    time: "18:00",
  },
  {
    id: "8",
    date: makeDay(24),
    title: "Quarterly Review",
    color: "success",
  },
];

const meta = {
  title: "UI/EventCalendar",
  component: EventCalendar,
  args: {
    events: SAMPLE_EVENTS,
    defaultMonth: new Date(year, month, 1),
  },
  render: (args) => (
    <StorySurface className="w-full max-w-4xl">
      <EventCalendar {...args} />
    </StorySurface>
  ),
} satisfies Meta<typeof EventCalendar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const MondayFirst: Story = {
  args: {
    weekStartsOn: 1,
  },
};

export const Compact: Story = {
  args: {
    size: "sm",
    maxEventsPerDay: 2,
  },
};
