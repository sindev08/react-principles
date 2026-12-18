import { fireEvent, render, screen } from "@testing-library/react";
import { createRef, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Combobox, type ComboboxOption } from "./Combobox";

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

const BASE_OPTIONS: ComboboxOption[] = [
  {
    label: "Next.js",
    value: "nextjs",
    description: "Full-stack React framework",
    badge: "Popular",
  },
  {
    label: "React Native",
    value: "react-native",
    description: "Cross-platform mobile apps",
  },
  {
    label: "Legacy Stack",
    value: "legacy",
    disabled: true,
  },
];

describe("Combobox", () => {
  afterEach(() => {
    window.matchMedia = originalMatchMedia;
  });

  it("filters options, selects via click or keyboard, and clears inline", () => {
    const onValueChange = vi.fn();
    const inputRef = createRef<HTMLInputElement>();

    const { container } = render(
      <Combobox
        ref={inputRef}
        name="framework"
        label="Framework"
        options={BASE_OPTIONS}
        onValueChange={onValueChange}
      />,
    );

    const input = screen.getByRole("combobox", { name: "Framework" });
    expect(inputRef.current).toBe(input);

    fireEvent.focus(input);
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    expect(screen.getByText("Popular")).toBeInTheDocument();

    // Filter to "React Native" and select with Enter
    fireEvent.change(input, { target: { value: "React Native" } });
    fireEvent.keyDown(input, { key: "Enter" });

    expect(onValueChange).toHaveBeenCalledWith("react-native");
    expect(input).toHaveValue("React Native");

    const hidden = container.querySelector('input[type="hidden"][name="framework"]');
    expect(hidden).toHaveValue("react-native");

    // Inline clear button resets value & query
    fireEvent.click(screen.getByRole("button", { name: "Clear selection" }));
    expect(onValueChange).toHaveBeenLastCalledWith("");
    expect(input).toHaveValue("");
  });

  it("supports allowCreate via both click and ArrowDown + Enter", () => {
    const onCreateOption = vi.fn();
    const onValueChange = vi.fn();

    render(
      <Combobox
        label="Tag"
        options={BASE_OPTIONS}
        allowCreate
        onCreateOption={onCreateOption}
        onValueChange={onValueChange}
      />,
    );

    const input = screen.getByRole("combobox", { name: "Tag" });

    // Partial match ("Native" matches "React Native" at index 0, "+ Create" at index 1)
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "Native" } });

    const createItem = screen.getByRole("option", { name: 'Create "Native"' });
    expect(createItem).toBeInTheDocument();

    // Move highlight from index 0 -> index 1 ("Create") and press Enter
    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "Enter" });

    expect(onCreateOption).toHaveBeenCalledWith("Native");
    expect(onValueChange).toHaveBeenCalledWith("Native");
    expect(input).toHaveValue("Native");

    // Exact match (case-insensitive) must NOT show "+ Create"
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "next.js" } });
    expect(
      screen.queryByRole("option", { name: /Create/i }),
    ).not.toBeInTheDocument();
  });

  it("supports controlled value and error messaging", () => {
    function ControlledCombobox() {
      const [val, setVal] = useState("nextjs");
      return (
        <Combobox
          label="Controlled Stack"
          options={BASE_OPTIONS}
          value={val}
          onValueChange={setVal}
          error="Stack does not match organization policy."
        />
      );
    }

    render(<ControlledCombobox />);

    const input = screen.getByRole("combobox", { name: "Controlled Stack" });
    expect(input).toHaveValue("Next.js");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(
      screen.getByText("Stack does not match organization policy."),
    ).toBeInTheDocument();
  });

  it("opens searchable BottomSheet on mobile viewports when bottomSheet is enabled", () => {
    mockViewport(false);
    const onValueChange = vi.fn();

    render(
      <Combobox
        label="Mobile Stack"
        mobileTitle="Choose Stack"
        options={BASE_OPTIONS}
        onValueChange={onValueChange}
      />,
    );

    const trigger = screen.getByRole("button", { name: "Mobile Stack" });
    fireEvent.click(trigger);

    expect(screen.getByRole("dialog")).toHaveAttribute("aria-modal", "true");
    expect(screen.getByText("Choose Stack")).toBeInTheDocument();

    const sheetSearch = screen.getByRole("combobox", { name: "Mobile Stack" });
    fireEvent.change(sheetSearch, { target: { value: "React Native" } });
    fireEvent.click(screen.getByRole("option", { name: /React Native/i }));

    expect(onValueChange).toHaveBeenCalledWith("react-native");
    expect(trigger).toHaveTextContent("React Native");
  });

  it("keeps inline combobox input on mobile when bottomSheet is false", () => {
    mockViewport(false);
    render(
      <Combobox
        label="Inline Mobile"
        options={BASE_OPTIONS}
        bottomSheet={false}
      />,
    );

    const input = screen.getByRole("combobox", { name: "Inline Mobile" });
    expect(input.tagName).toBe("INPUT");
    fireEvent.focus(input);
    expect(screen.getByRole("listbox")).toBeInTheDocument();
  });
});
