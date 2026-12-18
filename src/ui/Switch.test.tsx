import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { Label } from "./Label";
import { Switch } from "./Switch";

describe("Switch", () => {
  it("toggles when clicking either the switch button or its internal label", () => {
    const onChange = vi.fn();
    const ref = createRef<HTMLButtonElement>();

    render(
      <Switch
        ref={ref}
        label="Enable analytics"
        description="Track anonymous events"
        onChange={onChange}
      />,
    );

    const control = screen.getByRole("switch", { name: "Enable analytics" });
    expect(ref.current).toBe(control);
    expect(control).toHaveAttribute("aria-checked", "false");

    // Click internal <label htmlFor={switchId}>
    fireEvent.click(screen.getByText("Enable analytics"));
    expect(onChange).toHaveBeenCalledWith(true);
    expect(control).toHaveAttribute("aria-checked", "true");

    // Click button directly
    fireEvent.click(control);
    expect(onChange).toHaveBeenLastCalledWith(false);
    expect(control).toHaveAttribute("aria-checked", "false");
  });

  it("connects cleanly to an external <Label htmlFor> via explicit id", () => {
    const onChange = vi.fn();

    render(
      <div>
        <Label htmlFor="slack-alerts">Slack alerts</Label>
        <Switch id="slack-alerts" onChange={onChange} />
      </div>,
    );

    fireEvent.click(screen.getByText("Slack alerts"));
    expect(onChange).toHaveBeenCalledWith(true);
    expect(
      screen.getByRole("switch", { name: "Slack alerts" }),
    ).toHaveAttribute("aria-checked", "true");
  });

  it("does not toggle when disabled", () => {
    const onChange = vi.fn();

    render(<Switch label="Locked setting" disabled onChange={onChange} />);

    const control = screen.getByRole("switch", { name: "Locked setting" });
    expect(control).toBeDisabled();

    fireEvent.click(control);
    fireEvent.click(screen.getByText("Locked setting"));
    expect(onChange).not.toHaveBeenCalled();
  });
});
