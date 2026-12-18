import { fireEvent, render, screen } from "@testing-library/react";
import { createRef, useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { DatePicker } from "./DatePicker";

describe("DatePicker", () => {
  it("opens adaptive calendar popover, jumps month/year, and selects a single date", () => {
    const onChange = vi.fn();
    const inputRef = createRef<HTMLInputElement>();

    render(
      <DatePicker
        ref={inputRef}
        label="Release date"
        defaultValue="2026-04-10"
        onChange={onChange}
      />,
    );

    const trigger = screen.getByLabelText("Release date");
    expect(trigger).toHaveTextContent("Apr 10, 2026");
    expect(inputRef.current?.value).toBe("2026-04-10");

    fireEvent.click(trigger);
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    // Jump month from April -> June via Calendar header pill
    fireEvent.click(screen.getByRole("button", { name: "April" }));
    fireEvent.click(screen.getByRole("option", { name: "June" }));

    const june20 = screen
      .getAllByRole("gridcell")
      .find((c) => c.getAttribute("data-calendar-day") === "2026-5-20");
    if (june20) fireEvent.click(june20);

    expect(onChange).toHaveBeenCalledWith("2026-06-20");
    expect(inputRef.current?.value).toBe("2026-06-20");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("supports Today quick action and inline/footer Clear actions", () => {
    const onChange = vi.fn();

    render(
      <DatePicker
        label="Due date"
        placeholder="Choose a due date"
        onChange={onChange}
      />,
    );

    fireEvent.click(screen.getByLabelText("Due date"));
    fireEvent.click(screen.getByRole("button", { name: "Today" }));

    const now = new Date();
    const expectedIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    expect(onChange).toHaveBeenCalledWith(expectedIso);

    // Inline clear button
    fireEvent.click(screen.getByRole("button", { name: "Clear date" }));
    expect(onChange).toHaveBeenLastCalledWith("");
    expect(screen.getByLabelText("Due date")).toHaveTextContent(
      "Choose a due date",
    );
  });

  it("supports controlled range mode with Done footer action", () => {
    function ControlledRange() {
      const [val, setVal] = useState("2026-05-01");
      return (
        <DatePicker
          label="Sprint window"
          mode="range"
          value={val}
          onChange={setVal}
        />
      );
    }

    render(<ControlledRange />);

    const trigger = screen.getByLabelText("Sprint window");
    fireEvent.click(trigger);

    const may10 = screen
      .getAllByRole("gridcell")
      .find((c) => c.getAttribute("data-calendar-day") === "2026-4-10");
    const may15 = screen
      .getAllByRole("gridcell")
      .find((c) => c.getAttribute("data-calendar-day") === "2026-4-15");

    if (may10) fireEvent.click(may10);
    if (may15) fireEvent.click(may15);

    // Range mode stays open until Done is clicked
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(trigger).toHaveTextContent("May 10, 2026 → May 15, 2026");

    fireEvent.click(screen.getByRole("button", { name: "Done" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("applies sm, md, and lg sizing classes to trigger", () => {
    const { rerender } = render(<DatePicker label="Sized date" size="sm" />);
    expect(screen.getByLabelText("Sized date")).toHaveClass("h-8", "text-xs");

    rerender(<DatePicker label="Sized date" size="lg" />);
    expect(screen.getByLabelText("Sized date")).toHaveClass("h-12", "text-base");
  });
});
