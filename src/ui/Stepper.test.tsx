import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Stepper, type StepperStep } from "./Stepper";

const SAMPLE_STEPS: StepperStep[] = [
  { id: "account", title: "Account", description: "Credentials & profile" },
  { id: "workspace", title: "Workspace", description: "Team slug & region" },
  {
    id: "billing",
    title: "Billing",
    description: "Plan selection",
    optional: true,
  },
  { id: "review", title: "Review", description: "Confirm deployment" },
];

describe("Stepper", () => {
  it("marks current step with aria-current and blocks upcoming clicks by default", () => {
    const onStepClick = vi.fn();

    render(
      <Stepper
        steps={SAMPLE_STEPS}
        currentStep={1}
        onStepClick={onStepClick}
      />,
    );

    const completedBtn = screen.getByRole("button", { name: /Account/i });
    const currentBtn = screen.getByRole("button", { name: /Workspace/i });
    const upcomingBtn = screen.getByRole("button", { name: /Billing/i });

    expect(currentBtn).toHaveAttribute("aria-current", "step");
    expect(upcomingBtn).toBeDisabled();
    expect(screen.getByText("Optional")).toBeInTheDocument();

    // Clicking upcoming step does not fire callback
    fireEvent.click(upcomingBtn);
    expect(onStepClick).not.toHaveBeenCalled();

    // Clicking completed step navigates back
    fireEvent.click(completedBtn);
    expect(onStepClick).toHaveBeenCalledWith(0);
  });

  it("allows jumping to upcoming steps when allowClickUpcoming is true", () => {
    const onStepClick = vi.fn();

    render(
      <Stepper
        steps={SAMPLE_STEPS}
        currentStep={0}
        allowClickUpcoming
        orientation="horizontal"
        onStepClick={onStepClick}
      />,
    );

    const lastStepBtn = screen.getByRole("button", { name: /Review/i });
    expect(lastStepBtn).not.toBeDisabled();

    fireEvent.click(lastStepBtn);
    expect(onStepClick).toHaveBeenCalledWith(3);
  });

  it("renders progress header with step counter, percentage badge, and progressbar", () => {
    render(
      <Stepper
        steps={SAMPLE_STEPS}
        currentStep={1}
        showProgressHeader
        headerTitle="Setup Flow"
      />,
    );

    expect(screen.getByText("Setup Flow")).toBeInTheDocument();
    expect(screen.getByText("Step 2 of 4")).toBeInTheDocument();
    expect(screen.getByText("50%")).toBeInTheDocument();

    const progressbar = screen.getByRole("progressbar", { name: "Setup Flow" });
    expect(progressbar).toHaveAttribute("aria-valuenow", "50");
  });

  it("applies sm, md, and lg indicator sizes", () => {
    const { rerender } = render(
      <Stepper steps={SAMPLE_STEPS} currentStep={0} size="sm" />,
    );
    expect(screen.getByText("1").parentElement).toHaveClass("h-6", "w-6");

    rerender(<Stepper steps={SAMPLE_STEPS} currentStep={0} size="lg" />);
    expect(screen.getByText("1").parentElement).toHaveClass("h-10", "w-10");
  });

  it("supports explicit step status overrides including in_progress pulse and error state", () => {
    const onStepClick = vi.fn();
    const pipelineSteps: StepperStep[] = [
      { id: "build", title: "Build", status: "completed", meta: "1.4s" },
      { id: "test", title: "Test", status: "in_progress", meta: "Running" },
      { id: "audit", title: "Audit", status: "error", meta: "Failed" },
      { id: "deploy", title: "Deploy", status: "pending" },
    ];

    const { container } = render(
      <Stepper
        steps={pipelineSteps}
        currentStep={1}
        orientation="vertical"
        onStepClick={onStepClick}
      />,
    );

    // in_progress step renders live pulse indicator and aria-current="step"
    expect(
      container.querySelector('[data-stepper-pulse="true"]'),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Test/i })).toHaveAttribute(
      "aria-current",
      "step",
    );

    // error step renders red title, inline SVG icon, and remains clickable
    const errorTitle = screen.getByText("Audit");
    expect(errorTitle).toHaveClass("text-red-600");
    const errorBtn = screen.getByRole("button", { name: /Audit/i });
    expect(errorBtn).not.toBeDisabled();
    expect(errorBtn.querySelector("svg")).toBeInTheDocument();
    fireEvent.click(errorBtn);
    expect(onStepClick).toHaveBeenCalledWith(2);

    // pending step remains disabled by default
    expect(screen.getByRole("button", { name: /Deploy/i })).toBeDisabled();

    // meta values render cleanly
    expect(screen.getByText("1.4s")).toBeInTheDocument();
    expect(screen.getByText("Running")).toBeInTheDocument();
    expect(screen.getByText("Failed")).toBeInTheDocument();
  });

  it("renders step meta cleanly in horizontal orientation", () => {
    const stepsWithMeta: StepperStep[] = [
      { id: "lint", title: "Lint", status: "completed", meta: "98%" },
      { id: "typecheck", title: "Typecheck", status: "in_progress", meta: "2.4s" },
      { id: "ship", title: "Ship", status: "pending" },
    ];

    render(
      <Stepper
        steps={stepsWithMeta}
        currentStep={1}
        orientation="horizontal"
      />,
    );

    expect(screen.getByText("98%")).toBeInTheDocument();
    expect(screen.getByText("2.4s")).toBeInTheDocument();
  });
});
