import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Button } from "./Button";
import { Stepper, type StepperStep } from "./Stepper";
import { StorySurface } from "./storybook-utils";

const WIZARD_STEPS: StepperStep[] = [
  {
    id: "stack",
    title: "Choose Stack",
    description: "Next.js App Router or Vite SPA",
  },
  {
    id: "tokens",
    title: "Design Tokens",
    description: "Brand palette, radius, and typography",
  },
  {
    id: "addons",
    title: "Integrations",
    description: "Analytics and monitoring",
    optional: true,
  },
  {
    id: "export",
    title: "Review & Download",
    description: "Generate starter archive",
  },
];

const PIPELINE_STEPS: StepperStep[] = [
  {
    id: "script",
    title: "Script Draft",
    description: "Narrative structure locked",
    status: "completed",
    meta: "1.4s",
  },
  {
    id: "render",
    title: "Scene Render",
    description: "Compositing motion layers",
    status: "in_progress",
    meta: "68%",
  },
  {
    id: "qa",
    title: "Visual QA",
    description: "Frame contrast check failed",
    status: "error",
    meta: "Retry",
  },
  {
    id: "publish",
    title: "Publish",
    description: "Queue release bundle",
    status: "pending",
  },
];

const meta = {
  title: "UI/Stepper",
  component: Stepper,
  args: {
    steps: WIZARD_STEPS,
    currentStep: 1,
  },
} satisfies Meta<typeof Stepper>;

export default meta;
type Story = StoryObj<typeof meta>;

function VerticalInteractiveDemo() {
  const [step, setStep] = useState(1);

  return (
    <StorySurface className="w-[360px] space-y-4">
      <Stepper
        steps={WIZARD_STEPS}
        currentStep={step}
        onStepClick={setStep}
        orientation="vertical"
        showProgressHeader
        headerTitle="Starter Wizard"
      />
      <div className="flex justify-between pt-2">
        <Button
          size="sm"
          variant="outline"
          disabled={step === 0}
          onClick={() => setStep((s) => Math.max(0, s - 1))}
        >
          Back
        </Button>
        <Button
          size="sm"
          disabled={step === WIZARD_STEPS.length - 1}
          onClick={() =>
            setStep((s) => Math.min(WIZARD_STEPS.length - 1, s + 1))
          }
        >
          Continue
        </Button>
      </div>
    </StorySurface>
  );
}

function HorizontalInteractiveDemo() {
  const [step, setStep] = useState(2);

  return (
    <StorySurface className="w-[620px] space-y-6">
      <Stepper
        steps={WIZARD_STEPS}
        currentStep={step}
        onStepClick={setStep}
        orientation="horizontal"
        allowClickUpcoming
      />
      <p className="text-center text-xs text-slate-500 dark:text-slate-400">
        Edit mode enabled (<code>allowClickUpcoming</code>): click any step to
        jump directly.
      </p>
    </StorySurface>
  );
}

export const Default: Story = {
  render: () => <HorizontalInteractiveDemo />,
};

export const Vertical: Story = {
  render: () => <VerticalInteractiveDemo />,
};

export const SmallSize: Story = {
  render: () => (
    <StorySurface className="w-[560px]">
      <Stepper steps={WIZARD_STEPS} currentStep={2} size="sm" />
    </StorySurface>
  ),
};

export const PipelineStatuses: Story = {
  render: () => (
    <StorySurface className="w-[420px] space-y-6">
      <Stepper
        steps={PIPELINE_STEPS}
        currentStep={1}
        orientation="vertical"
        onStepClick={() => {}}
      />
    </StorySurface>
  ),
};
