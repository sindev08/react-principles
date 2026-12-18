import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { BottomSheet, type BottomSheetSize } from "./BottomSheet";
import { Button } from "./Button";
import { Input } from "./Input";
import { StorySurface } from "./storybook-utils";

const meta = {
  title: "UI/BottomSheet",
  component: BottomSheet,
} satisfies Meta<typeof BottomSheet>;

export default meta;
type Story = StoryObj<typeof meta>;

function DefaultDemo() {
  const [open, setOpen] = useState(false);

  return (
    <StorySurface className="w-[380px]">
      <Button onClick={() => setOpen(true)}>Open Bottom Sheet</Button>
      <BottomSheet
        open={open}
        onOpenChange={setOpen}
        title="Deployment Region"
        description="Choose the primary edge region for your production build."
        footer={
          <>
            <BottomSheet.Close>Cancel</BottomSheet.Close>
            <Button onClick={() => setOpen(false)}>Confirm</Button>
          </>
        }
      >
        <div className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
          <p>
            Mobile-first bottom sheet with safe-area padding, drag handle pill,
            focus trap, and ref-counted body scroll locking.
          </p>
          <Input label="Region alias" defaultValue="us-east-1" />
        </div>
      </BottomSheet>
    </StorySurface>
  );
}

function DesktopCenteredDemo() {
  const [open, setOpen] = useState(false);

  return (
    <StorySurface className="w-[380px]">
      <Button variant="outline" onClick={() => setOpen(true)}>
        Open Bottom-Docked Sheet
      </Button>
      <BottomSheet
        open={open}
        onOpenChange={setOpen}
        desktopCentered={false}
        size="md"
      >
        <BottomSheet.Header>
          <BottomSheet.Title>Edit Workspace</BottomSheet.Title>
          <BottomSheet.Description>
            Renders as a bottom sheet on mobile viewports and a centered dialog
            modal on desktop.
          </BottomSheet.Description>
        </BottomSheet.Header>
        <BottomSheet.Body className="space-y-4">
          <Input label="Workspace name" defaultValue="React Principles" />
          <Input label="Slug" defaultValue="react-principles" />
        </BottomSheet.Body>
        <BottomSheet.Footer>
          <BottomSheet.Close>Cancel</BottomSheet.Close>
          <Button onClick={() => setOpen(false)}>Save Changes</Button>
        </BottomSheet.Footer>
      </BottomSheet>
    </StorySurface>
  );
}

function SizesDemo() {
  const [activeSize, setActiveSize] = useState<BottomSheetSize | null>(null);
  const sizes: BottomSheetSize[] = ["sm", "md", "lg", "full"];

  return (
    <StorySurface className="w-[420px]">
      <div className="flex flex-wrap gap-2">
        {sizes.map((size) => (
          <Button
            key={size}
            size="sm"
            variant="outline"
            onClick={() => setActiveSize(size)}
          >
            Size: {size}
          </Button>
        ))}
      </div>
      <BottomSheet
        open={activeSize !== null}
        onOpenChange={(next) => {
          if (!next) setActiveSize(null);
        }}
        size={activeSize ?? "md"}
        title={`BottomSheet (${activeSize ?? "md"})`}
        description="Size controls maximum viewport height and centered modal width."
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Active size preset: <strong>{activeSize ?? "md"}</strong>
        </p>
      </BottomSheet>
    </StorySurface>
  );
}

export const Default: Story = {
  args: {
    open: false,
    onOpenChange: () => {},
    children: null,
  },
  render: () => <DefaultDemo />,
};

export const DesktopCentered: Story = {
  args: {
    open: false,
    onOpenChange: () => {},
    children: null,
  },
  render: () => <DesktopCenteredDemo />,
};

export const Sizes: Story = {
  args: {
    open: false,
    onOpenChange: () => {},
    children: null,
  },
  render: () => <SizesDemo />,
};
