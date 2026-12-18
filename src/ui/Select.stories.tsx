import type { Meta, StoryObj } from "@storybook/react";
import { Select } from "./Select";
import { SAMPLE_OPTIONS, StorySurface } from "./storybook-utils";

const meta = {
  title: "UI/Select",
  component: Select,
  args: {
    label: "Section",
    description: "Pick a section to preview.",
    placeholder: "Choose a section",
    options: SAMPLE_OPTIONS.map(({ label, value, disabled }) => ({
      label,
      value,
      disabled,
    })),
    size: "md",
  },
  render: (args) => (
    <StorySurface className="w-[360px]">
      <Select {...args} />
    </StorySurface>
  ),
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const RichOptions: Story = {
  render: () => (
    <StorySurface className="w-[380px]">
      <Select
        label="Deployment Tier"
        description="Custom accessible listbox with descriptions and badges."
        defaultValue="pro"
        options={[
          {
            label: "Starter",
            value: "starter",
            description: "Hobby projects and personal previews",
            badge: "Free",
          },
          {
            label: "Pro",
            value: "pro",
            description: "Production apps with global edge caching",
            badge: "Popular",
          },
          {
            label: "Enterprise",
            value: "enterprise",
            description: "Dedicated clusters and SSO compliance",
            disabled: true,
            badge: "Contact",
          },
        ]}
      />
    </StorySurface>
  ),
};

export const Variants: Story = {
  render: () => (
    <StorySurface className="grid w-[360px] gap-4">
      <Select
        variant="default"
        label="Default"
        options={SAMPLE_OPTIONS}
        defaultValue="cookbook"
      />
      <Select
        variant="pill"
        label="Pill"
        options={SAMPLE_OPTIONS}
        defaultValue="cli"
      />
      <Select
        variant="ghost"
        label="Ghost"
        options={SAMPLE_OPTIONS}
        defaultValue="playground"
      />
    </StorySurface>
  ),
};

export const Sizes: Story = {
  render: () => (
    <StorySurface className="grid w-[360px] gap-4">
      <Select
        size="sm"
        label="Small"
        options={[{ label: "Button", value: "button" }]}
        defaultValue="button"
      />
      <Select
        size="md"
        label="Medium"
        options={[{ label: "Input", value: "input" }]}
        defaultValue="input"
      />
      <Select
        size="lg"
        label="Large"
        options={[{ label: "Dialog", value: "dialog" }]}
        defaultValue="dialog"
      />
    </StorySurface>
  ),
};

export const ErrorState: Story = {
  render: () => (
    <StorySurface className="w-[360px]">
      <Select
        label="Framework"
        error="Please choose a supported framework."
        placeholder="Select framework"
        options={[
          { label: "Next.js", value: "nextjs" },
          { label: "Vite", value: "vitejs" },
        ]}
      />
    </StorySurface>
  ),
};
