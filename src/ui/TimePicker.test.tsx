import { fireEvent, render, screen } from "@testing-library/react";
import { createRef, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TimePicker } from "./TimePicker";

const originalMatchMedia = window.matchMedia;

function mockViewport(isDesktop: boolean) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: isDesktop,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
}

describe("TimePicker", () => {
  afterEach(() => {
    window.matchMedia = originalMatchMedia;
  });

  it("allows typing HH:mm on desktop with auto-formatting and 00:00–23:59 clamping", () => {
    mockViewport(true);
    const onChange = vi.fn();
    const hiddenRef = createRef<HTMLInputElement>();

    render(
      <TimePicker
        ref={hiddenRef}
        label="Start time"
        onChange={onChange}
      />,
    );

    const input = screen.getByLabelText("Start time");

    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "0930" } });
    expect(input).toHaveValue("09:30");
    fireEvent.keyDown(input, { key: "Enter" });

    expect(onChange).toHaveBeenCalledWith("09:30");
    expect(hiddenRef.current?.value).toBe("09:30");

    // Out-of-bounds clamping on blur
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "29:85" } });
    fireEvent.blur(input);

    expect(onChange).toHaveBeenLastCalledWith("23:59");
    expect(input).toHaveValue("23:59");
  });

  it("steps hours and minutes via digital dial arrows, selects presets, Done, and Clear", () => {
    mockViewport(true);
    const onChange = vi.fn();

    render(
      <TimePicker
        label="Meeting time"
        minuteStep={15}
        presets={["08:00", "14:00"]}
        onChange={onChange}
      />,
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Toggle time picker" }),
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    // Decrement hour from empty (00) wraps to 23
    fireEvent.click(screen.getByRole("button", { name: "Decrement hour" }));
    expect(onChange).toHaveBeenLastCalledWith("23:00");

    // Increment hour wraps 23 -> 00, then +1 -> 01
    fireEvent.click(screen.getByRole("button", { name: "Increment hour" }));
    expect(onChange).toHaveBeenLastCalledWith("00:00");

    // Decrement minute wraps 00 -> 45 with minuteStep={15}
    fireEvent.click(screen.getByRole("button", { name: "Decrement minute" }));
    expect(onChange).toHaveBeenLastCalledWith("00:45");

    // Increment minute wraps 45 -> 00 with minuteStep={15}
    fireEvent.click(screen.getByRole("button", { name: "Increment minute" }));
    expect(onChange).toHaveBeenLastCalledWith("00:00");

    // Preset click selects and closes
    fireEvent.click(screen.getByRole("button", { name: "14:00" }));
    expect(onChange).toHaveBeenLastCalledWith("14:00");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    // Clear inline
    fireEvent.click(screen.getByRole("button", { name: "Clear time" }));
    expect(onChange).toHaveBeenLastCalledWith("");
  });

  it("supports direct 2-digit typing in digital dial with auto-advance and Done button", () => {
    mockViewport(true);
    const onChange = vi.fn();

    render(
      <TimePicker
        label="Shift start"
        minuteStep={15}
        presets={[]}
        onChange={onChange}
      />,
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Toggle time picker" }),
    );

    // Presets row should not render when presets={[]}
    expect(screen.queryByRole("button", { name: "08:00" })).not.toBeInTheDocument();

    const hourDial = screen.getByRole("textbox", { name: "Hour" });
    const minuteDial = screen.getByRole("textbox", { name: "Minute" });

    fireEvent.focus(hourDial);
    fireEvent.change(hourDial, { target: { value: "14" } });
    expect(onChange).toHaveBeenLastCalledWith("14:00");
    expect(document.activeElement).toBe(minuteDial);

    // Free-typing arbitrary minute (25) works even when minuteStep={15}
    fireEvent.change(minuteDial, { target: { value: "25" } });
    expect(onChange).toHaveBeenLastCalledWith("14:25");

    // Keyboard ArrowUp on minute jumps by minuteStep
    fireEvent.keyDown(minuteDial, { key: "ArrowUp" });
    expect(onChange).toHaveBeenLastCalledWith("14:40");

    // Done closes the popover
    fireEvent.click(screen.getByRole("button", { name: "Done" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("supports 12h display format with AM/PM switching and controlled value", () => {
    mockViewport(true);

    function Controlled12h() {
      const [time, setTime] = useState("14:30");
      return (
        <div>
          <TimePicker
            label="Alarm"
            format="12h"
            value={time}
            onChange={setTime}
          />
          <span data-testid="canonical">{time}</span>
        </div>
      );
    }

    render(<Controlled12h />);

    const input = screen.getByLabelText("Alarm");
    expect(input).toHaveValue("02:30 PM");

    fireEvent.click(
      screen.getByRole("button", { name: "Toggle time picker" }),
    );

    // 12h hour dial wraps 12 <-> 1 within period
    fireEvent.click(screen.getByRole("button", { name: "Decrement hour" }));
    expect(screen.getByTestId("canonical")).toHaveTextContent("13:30");
    fireEvent.click(screen.getByRole("button", { name: "Decrement hour" }));
    expect(screen.getByTestId("canonical")).toHaveTextContent("12:30");

    fireEvent.click(screen.getByRole("button", { name: "AM" }));

    expect(screen.getByTestId("canonical")).toHaveTextContent("00:30");
    expect(input).toHaveValue("12:30 AM");
  });

  it("renders a touch button trigger opening BottomSheet on mobile viewports", () => {
    mockViewport(false);
    const onChange = vi.fn();

    render(
      <TimePicker
        label="Pickup time"
        defaultValue="10:15"
        onChange={onChange}
      />,
    );

    const trigger = screen.getByRole("button", { name: "Pickup time" });
    expect(trigger.tagName).toBe("BUTTON");
    expect(trigger).toHaveTextContent("10:15");

    fireEvent.click(trigger);
    const sheet = screen.getByRole("dialog");
    expect(sheet).toHaveAttribute("aria-modal", "true");

    fireEvent.click(screen.getByRole("button", { name: "Now" }));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0]?.[0]).toMatch(/^\d{2}:\d{2}$/);
  });

  it("supports touch swipe up/down on mobile Hour and Minute dial boxes", () => {
    mockViewport(false);
    const onChange = vi.fn();

    render(
      <TimePicker
        label="Touch dial"
        defaultValue="10:15"
        minuteStep={5}
        onChange={onChange}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Touch dial" }));

    const hourDial = screen.getByLabelText("Hour");
    const minuteDial = screen.getByLabelText("Minute");

    // Swipe up on Hour (10 -> 11)
    fireEvent.touchStart(hourDial, { touches: [{ clientY: 200 }] });
    fireEvent.touchMove(hourDial, { touches: [{ clientY: 170 }] });
    fireEvent.touchEnd(hourDial);
    expect(onChange).toHaveBeenLastCalledWith("11:15");

    // Swipe down on Minute (15 -> 10)
    fireEvent.touchStart(minuteDial, { touches: [{ clientY: 200 }] });
    fireEvent.touchMove(minuteDial, { touches: [{ clientY: 230 }] });
    fireEvent.touchEnd(minuteDial);
    expect(onChange).toHaveBeenLastCalledWith("11:10");

    // Pointer drag up on Hour (11 -> 12)
    fireEvent(
      hourDial,
      new MouseEvent("pointerdown", { bubbles: true, button: 0, clientY: 200 }),
    );
    fireEvent(
      hourDial,
      new MouseEvent("pointermove", { bubbles: true, clientY: 170 }),
    );
    fireEvent(hourDial, new MouseEvent("pointerup", { bubbles: true }));
    expect(onChange).toHaveBeenLastCalledWith("12:10");
  });

  it("supports custom hourStep for hour dial stepping and wraparound", () => {
    mockViewport(true);
    const onChange = vi.fn();

    render(
      <TimePicker
        label="Shift interval"
        defaultValue="02:00"
        hourStep={3}
        onChange={onChange}
      />,
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Toggle time picker" }),
    );

    fireEvent.click(screen.getByRole("button", { name: "Increment hour" }));
    expect(onChange).toHaveBeenLastCalledWith("05:00");

    fireEvent.click(screen.getByRole("button", { name: "Decrement hour" }));
    expect(onChange).toHaveBeenLastCalledWith("02:00");

    fireEvent.click(screen.getByRole("button", { name: "Decrement hour" }));
    expect(onChange).toHaveBeenLastCalledWith("23:00");
  });
});
