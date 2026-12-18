import { fireEvent, render, screen } from "@testing-library/react";
import { createRef, useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Select } from "./Select";

describe("Select", () => {
  it("renders rich options and invokes both onValueChange and synthetic onChange", () => {
    const onValueChange = vi.fn();
    const onChange = vi.fn();
    const hiddenRef = createRef<HTMLInputElement>();

    render(
      <Select
        ref={hiddenRef}
        name="tier"
        label="Plan"
        placeholder="Choose a plan"
        onValueChange={onValueChange}
        onChange={onChange}
        options={[
          {
            label: "Starter",
            value: "starter",
            description: "Solo hobby apps",
            badge: "Free",
          },
          {
            label: "Pro",
            value: "pro",
            description: "Production teams",
            badge: "Popular",
          },
          {
            label: "Enterprise",
            value: "enterprise",
            disabled: true,
          },
        ]}
      />,
    );

    const trigger = screen.getByRole("combobox", { name: "Plan" });
    expect(trigger).toHaveTextContent("Choose a plan");

    fireEvent.click(trigger);

    expect(screen.getByRole("listbox", { name: "Plan" })).toBeInTheDocument();
    expect(screen.getByText("Production teams")).toBeInTheDocument();
    expect(screen.getByText("Popular")).toBeInTheDocument();

    // Disabled option should not select
    fireEvent.click(screen.getByRole("option", { name: /Enterprise/i }));
    expect(onValueChange).not.toHaveBeenCalled();

    // Select "Pro"
    fireEvent.click(screen.getByRole("option", { name: /Pro/i }));
    expect(onValueChange).toHaveBeenCalledWith("pro");
    expect(onChange).toHaveBeenCalledWith({
      target: { value: "pro", name: "tier" },
      currentTarget: { value: "pro", name: "tier" },
    });
    expect(hiddenRef.current?.value).toBe("pro");
    expect(trigger).toHaveTextContent("Pro");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("supports keyboard navigation (ArrowDown, ArrowUp, Home, End, Enter, Escape)", () => {
    const onValueChange = vi.fn();

    render(
      <Select
        label="Framework"
        onValueChange={onValueChange}
        options={[
          { label: "Next.js", value: "nextjs" },
          { label: "Disabled Opt", value: "disabled", disabled: true },
          { label: "Vite", value: "vite" },
          { label: "Remix", value: "remix" },
        ]}
      />,
    );

    const trigger = screen.getByRole("combobox", { name: "Framework" });

    // Open with ArrowDown (highlights index 0: Next.js)
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    expect(screen.getByRole("listbox")).toBeInTheDocument();

    // Move down -> skips disabled option -> highlights Vite
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    fireEvent.keyDown(trigger, { key: "Enter" });
    expect(onValueChange).toHaveBeenCalledWith("vite");

    // Reopen, jump to End (Remix), then Home (Next.js), then Escape
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    fireEvent.keyDown(trigger, { key: "End" });
    fireEvent.keyDown(trigger, { key: "Enter" });
    expect(onValueChange).toHaveBeenLastCalledWith("remix");

    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    fireEvent.keyDown(trigger, { key: "Home" });
    fireEvent.keyDown(trigger, { key: "Escape" });
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("supports controlled state and fallback <option> children", () => {
    function ControlledFallback() {
      const [val, setVal] = useState("ca");
      return (
        <Select
          label="Country"
          value={val}
          onChange={(e) => setVal(e.currentTarget.value)}
        >
          <option value="us">United States</option>
          <option value="ca">Canada</option>
        </Select>
      );
    }

    render(<ControlledFallback />);

    const trigger = screen.getByRole("combobox", { name: "Country" });
    expect(trigger).toHaveTextContent("Canada");

    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole("option", { name: "United States" }));
    expect(trigger).toHaveTextContent("United States");
  });
});
