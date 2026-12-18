import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { EventCalendar, type CalendarEvent } from "./EventCalendar";

const APRIL_2026 = new Date(2026, 3, 1);

const SAMPLE_EVENTS: CalendarEvent[] = [
  {
    id: "e1",
    date: "2026-04-10",
    title: "Design Review",
    color: "primary",
    time: "10:00",
    badge: "Team",
  },
  {
    id: "e2",
    date: "2026-04-10",
    title: "Release Candidate",
    color: "success",
  },
  {
    id: "e3",
    date: "2026-04-10",
    title: "Security Audit",
    color: "warning",
  },
  {
    id: "e4",
    date: "2026-04-10",
    title: "Retrospective",
    color: "info",
  },
  {
    id: "e5",
    date: new Date(2026, 3, 15),
    title: "Cookbook Launch",
    color: "error",
  },
];

describe("EventCalendar", () => {
  it("renders month header, weekday labels, and events for the active month", () => {
    render(
      <EventCalendar
        defaultMonth={APRIL_2026}
        events={SAMPLE_EVENTS}
        maxEventsPerDay={2}
      />,
    );

    expect(screen.getByText("April 2026")).toBeInTheDocument();
    expect(screen.getByText("5 events")).toBeInTheDocument();
    expect(screen.getByText("Design Review")).toBeInTheDocument();
    expect(screen.getByText("Release Candidate")).toBeInTheDocument();
    expect(screen.getByText("+2 more")).toBeInTheDocument();
    expect(screen.queryByText("Retrospective")).not.toBeInTheDocument();
  });

  it("navigates between months with Prev, Next, and Today buttons", () => {
    const onMonthChange = vi.fn();

    render(
      <EventCalendar
        defaultMonth={APRIL_2026}
        events={SAMPLE_EVENTS}
        onMonthChange={onMonthChange}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Next month" }));
    expect(screen.getByText("May 2026")).toBeInTheDocument();
    expect(onMonthChange).toHaveBeenCalledWith(new Date(2026, 4, 1));

    fireEvent.click(screen.getByRole("button", { name: "Previous month" }));
    expect(screen.getByText("April 2026")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Today" }));
    expect(onMonthChange).toHaveBeenCalledTimes(3);
  });

  it("fires onEventClick, onDayClick, and expands overflow popover", () => {
    const onEventClick = vi.fn();
    const onDayClick = vi.fn();

    render(
      <EventCalendar
        defaultMonth={APRIL_2026}
        events={SAMPLE_EVENTS}
        maxEventsPerDay={2}
        onEventClick={onEventClick}
        onDayClick={onDayClick}
      />,
    );

    fireEvent.click(screen.getByText("Cookbook Launch"));
    expect(onEventClick).toHaveBeenCalledWith(SAMPLE_EVENTS[4]);
    expect(onDayClick).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Select 2026-04-15" }));
    expect(onDayClick).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByText("+2 more"));
    expect(screen.getByRole("dialog", { name: "Events for 2026-04-10" })).toBeInTheDocument();
    expect(screen.getByText("Retrospective")).toBeInTheDocument();
  });

  it("supports weekStartsOn=1 and size variants", () => {
    const { container } = render(
      <EventCalendar
        defaultMonth={APRIL_2026}
        events={SAMPLE_EVENTS}
        weekStartsOn={1}
        size="lg"
      />,
    );

    expect(screen.getByText("Mon")).toBeInTheDocument();
    expect(container.querySelector("[data-date='2026-04-10']")).toHaveClass(
      "min-h-36",
    );
  });
});
