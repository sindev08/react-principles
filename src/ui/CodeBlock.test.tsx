import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CodeBlock } from "./CodeBlock";

const SAMPLE_CODE = `import { useState } from "react";

export function Counter() {
  const [count, setCount] = useState(0);
  // Increment handler
  return <button onClick={() => setCount(count + 1)}>{count}</button>;
}`;

describe("CodeBlock", () => {
  it("renders filename, language badge, and highlighted tokens", () => {
    render(
      <CodeBlock
        code={SAMPLE_CODE}
        language="tsx"
        filename="Counter.tsx"
        showLineNumbers
        highlightLines={[4]}
      />,
    );

    expect(screen.getByText("Counter.tsx")).toBeInTheDocument();
    expect(screen.getByText("tsx")).toBeInTheDocument();
    expect(screen.getByText("import")).toBeInTheDocument();

    const line4 = document.querySelector("[data-line='4']");
    expect(line4).toHaveAttribute("data-highlighted", "true");
    expect(screen.getByText("4")).toBeInTheDocument();
  });

  it("copies code to clipboard and displays Copied feedback", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, {
      clipboard: { writeText },
    });

    render(<CodeBlock code="const x = 42;" language="typescript" />);

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Copy code" }));
    });

    expect(writeText).toHaveBeenCalledWith("const x = 42;");
    expect(screen.getByText("Copied")).toBeInTheDocument();
  });

  it("collapses long code blocks with maxLines and expands on click", () => {
    const longCode = Array.from(
      { length: 8 },
      (_, idx) => `const line${idx + 1} = ${idx + 1};`,
    ).join("\n");

    render(<CodeBlock code={longCode} maxLines={3} collapsible />);

    expect(screen.getByText("line1")).toBeInTheDocument();
    expect(screen.queryByText("line6")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Show more \(8 lines\)/i }));
    expect(screen.getByText("line6")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Show less/i })).toBeInTheDocument();
  });

  it("applies size classes and hides copy button when showCopyButton is false", () => {
    const { container } = render(
      <CodeBlock
        code="pnpm test"
        language="bash"
        size="sm"
        showCopyButton={false}
      />,
    );

    expect(screen.queryByRole("button", { name: "Copy code" })).not.toBeInTheDocument();
    expect(container.querySelector("pre")).toHaveClass("text-xs");
  });
});
