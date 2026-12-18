import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Combobox, type ComboboxOption } from "./Combobox";
import { SAMPLE_OPTIONS, StorySurface } from "./storybook-utils";

const meta = {
  title: "UI/Combobox",
  component: Combobox,
  args: {
    options: SAMPLE_OPTIONS,
    label: "Surface",
    description: "Filter and pick a product area.",
    placeholder: "Search areas...",
  },
  render: (args) => (
    <StorySurface className="w-[420px]">
      <Combobox {...args} />
    </StorySurface>
  ),
} satisfies Meta<typeof Combobox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Preselected: Story = {
  args: {
    defaultValue: "cookbook",
  },
};

function CreatableDemo() {
  const [options, setOptions] = useState<ComboboxOption[]>([
    { label: "Design System", value: "design-system", badge: "Core" },
    { label: "Frontend", value: "frontend", badge: "Core" },
    { label: "DevOps", value: "devops" },
  ]);
  const [selected, setSelected] = useState("design-system");

  return (
    <StorySurface className="w-[420px]">
      <Combobox
        label="Tag"
        description="Type a custom tag name to create a new option on the fly."
        placeholder="Search or create tag..."
        options={options}
        value={selected}
        onValueChange={setSelected}
        allowCreate
        onCreateOption={(newTag) => {
          setOptions((prev) => [
            ...prev,
            { label: newTag, value: newTag, badge: "New" },
          ]);
        }}
      />
    </StorySurface>
  );
}

export const Creatable: Story = {
  render: () => <CreatableDemo />,
};

export const SizesAndError: Story = {
  render: () => (
    <StorySurface className="grid w-[420px] gap-4">
      <Combobox
        size="sm"
        label="Small"
        options={SAMPLE_OPTIONS}
        defaultValue="cli"
      />
      <Combobox
        size="md"
        label="Medium"
        options={SAMPLE_OPTIONS}
        defaultValue="cookbook"
      />
      <Combobox
        size="lg"
        label="Large (Error)"
        options={SAMPLE_OPTIONS}
        error="Please choose a valid product surface."
      />
    </StorySurface>
  ),
};
