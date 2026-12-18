import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { InlineEdit } from "./InlineEdit";

describe("InlineEdit", () => {
  it("renders idle value or placeholder and switches to focused input on click", () => {
    render(<InlineEdit placeholder="Click to add title" ariaLabel="Document title" />);

    const trigger = screen.getByRole("button", { name: "Document title" });
    expect(trigger).toHaveTextContent("Click to add title");

    fireEvent.click(trigger);

    const input = screen.getByRole("textbox", { name: "Document title" });
    expect(input).toHaveFocus();
  });

  it("commits updated text on Enter and blur without duplicate calls", () => {
    const onCommit = vi.fn();

    render(
      <InlineEdit
        defaultValue="Initial Title"
        onCommit={onCommit}
        ariaLabel="Project name"
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Project name" }));
    const input = screen.getByRole("textbox", { name: "Project name" });

    fireEvent.change(input, { target: { value: "Updated Title" } });
    fireEvent.keyDown(input, { key: "Enter" });

    expect(onCommit).toHaveBeenCalledTimes(1);
    expect(onCommit).toHaveBeenCalledWith("Updated Title");
    expect(screen.getByRole("button", { name: "Project name" })).toHaveTextContent(
      "Updated Title",
    );

    // Edit again and commit via blur
    fireEvent.click(screen.getByRole("button", { name: "Project name" }));
    const inputAgain = screen.getByRole("textbox", { name: "Project name" });
    fireEvent.change(inputAgain, { target: { value: "Blurred Title" } });
    fireEvent.blur(inputAgain);

    expect(onCommit).toHaveBeenCalledTimes(2);
    expect(onCommit).toHaveBeenLastCalledWith("Blurred Title");
  });

  it("cancels edit on Escape, restores previous text, and does not call onCommit", () => {
    const onCommit = vi.fn();
    const onCancel = vi.fn();

    render(
      <InlineEdit
        defaultValue="Keep Me"
        onCommit={onCommit}
        onCancel={onCancel}
        ariaLabel="Guest name"
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Guest name" }));
    const input = screen.getByRole("textbox", { name: "Guest name" });

    fireEvent.change(input, { target: { value: "Accidental Edit" } });
    fireEvent.keyDown(input, { key: "Escape" });

    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onCommit).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Guest name" })).toHaveTextContent("Keep Me");
  });

  it("supports controlled mode and syncs external value changes", () => {
    function ControlledHarness() {
      const [val, setVal] = useState("Alpha");
      return (
        <div>
          <button type="button" onClick={() => setVal("External Reset")}>
            Reset value
          </button>
          <InlineEdit value={val} onCommit={setVal} ariaLabel="Controlled cell" />
        </div>
      );
    }

    render(<ControlledHarness />);
    expect(screen.getByRole("button", { name: "Controlled cell" })).toHaveTextContent("Alpha");

    fireEvent.click(screen.getByRole("button", { name: "Reset value" }));
    expect(screen.getByRole("button", { name: "Controlled cell" })).toHaveTextContent(
      "External Reset",
    );
  });

  it("commits immediately on change in select mode and respects disabled state", () => {
    const onCommit = vi.fn();
    const options = [
      { label: "Pending", value: "pending" },
      { label: "Confirmed", value: "confirmed" },
      { label: "Declined", value: "declined" },
    ];

    const { rerender } = render(
      <InlineEdit
        mode="select"
        defaultValue="pending"
        options={options}
        onCommit={onCommit}
        ariaLabel="RSVP status"
      />,
    );

    const select = screen.getByRole("combobox", { name: "RSVP status" });
    expect(select).toHaveValue("pending");

    fireEvent.change(select, { target: { value: "confirmed" } });
    expect(onCommit).toHaveBeenCalledTimes(1);
    expect(onCommit).toHaveBeenCalledWith("confirmed");
    expect(select).toHaveValue("confirmed");

    rerender(
      <InlineEdit
        disabled
        defaultValue="Locked cell"
        onCommit={onCommit}
        ariaLabel="Locked text"
      />,
    );

    const lockedBtn = screen.getByRole("button", { name: "Locked text" });
    expect(lockedBtn).toBeDisabled();
    fireEvent.click(lockedBtn);
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });
});
