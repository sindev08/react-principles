import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Calendar, type DateRange } from "./Calendar";

describe("Calendar", () => {
  it("selects a date in single mode and marks today with aria-current", () => {
    const onSelect = vi.fn();
    const today = new Date();

    render(
      <Calendar
        mode="single"
        defaultMonth={new Date(today.getFullYear(), today.getMonth(), 1)}
        onSelect={onSelect}
      />,
    );

    const todayCells = screen
      .getAllByRole("gridcell")
      .filter((cell) => cell.getAttribute("aria-current") === "date");
    expect(todayCells.length).toBeGreaterThanOrEqual(1);

    const day15 = screen
      .getAllByRole("gridcell")
      .find((cell) => cell.textContent === "15" && !cell.hasAttribute("disabled"));
    expect(day15).toBeDefined();
    if (day15) {
      fireEvent.click(day15);
    }

    expect(onSelect).toHaveBeenCalledTimes(1);
    const selectedArg = onSelect.mock.calls[0]?.[0];
    expect(selectedArg).toBeInstanceOf(Date);
    expect((selectedArg as Date).getDate()).toBe(15);
  });

  it("switches month and year interactively via header pill buttons", () => {
    const onSelect = vi.fn();

    render(
      <Calendar
        defaultMonth={new Date(2026, 3, 1)}
        fromYear={1990}
        toYear={2030}
        onSelect={onSelect}
      />,
    );

    // Click Month pill ("April") -> opens 12-month grid -> pick "August"
    fireEvent.click(screen.getByRole("button", { name: "April" }));
    expect(
      screen.getByRole("listbox", { name: "Select month" }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("option", { name: "August" }));
    expect(screen.getByRole("button", { name: "August" })).toBeInTheDocument();

    // Click Year pill ("2026") -> opens scrollable year grid -> pick "1998"
    fireEvent.click(screen.getByRole("button", { name: "2026" }));
    expect(
      screen.getByRole("listbox", { name: "Select year" }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("option", { name: "1998" }));
    expect(screen.getByRole("button", { name: "1998" })).toBeInTheDocument();

    // Pick day 17 in August 1998
    const targetCell = screen
      .getAllByRole("gridcell")
      .find(
        (cell) =>
          cell.getAttribute("data-calendar-day") === "1998-7-17",
      );
    expect(targetCell).toBeDefined();
    if (targetCell) {
      fireEvent.click(targetCell);
    }

    const picked = onSelect.mock.calls[0]?.[0] as Date;
    expect(picked.getFullYear()).toBe(1998);
    expect(picked.getMonth()).toBe(7);
    expect(picked.getDate()).toBe(17);
  });

  it("supports range selection and Monday-first weekStartsOn", () => {
    const onSelect = vi.fn();

    render(
      <Calendar
        mode="range"
        weekStartsOn={1}
        defaultMonth={new Date(2026, 4, 1)}
        onSelect={onSelect}
      />,
    );

    expect(screen.getByText("Mo")).toBeInTheDocument();

    const may10 = screen
      .getAllByRole("gridcell")
      .find((c) => c.getAttribute("data-calendar-day") === "2026-4-10");
    const may14 = screen
      .getAllByRole("gridcell")
      .find((c) => c.getAttribute("data-calendar-day") === "2026-4-14");

    if (may10) fireEvent.click(may10);
    if (may14) fireEvent.click(may14);

    expect(onSelect).toHaveBeenCalledTimes(2);
    const range = onSelect.mock.calls[1]?.[0] as DateRange;
    expect(range.from.getDate()).toBe(10);
    expect(range.to?.getDate()).toBe(14);
  });

  it("scopes keyboard arrow focus to the active calendar instance", () => {
    render(
      <div>
        <div data-testid="cal-a">
          <Calendar defaultMonth={new Date(2026, 5, 10)} />
        </div>
        <div data-testid="cal-b">
          <Calendar defaultMonth={new Date(2026, 5, 10)} />
        </div>
      </div>,
    );

    const calB = screen.getByTestId("cal-b");
    const gridB = within(calB).getByRole("grid");
    const june10B = within(calB)
      .getAllByRole("gridcell")
      .find((c) => c.getAttribute("data-calendar-day") === "2026-5-10");
    const june11B = within(calB)
      .getAllByRole("gridcell")
      .find((c) => c.getAttribute("data-calendar-day") === "2026-5-11");

    june10B?.focus();
    expect(june10B).toHaveFocus();

    fireEvent.keyDown(gridB, { key: "ArrowRight" });
    expect(june11B).toHaveFocus();
  });
});
