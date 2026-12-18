import type { Meta, StoryObj } from "@storybook/react";
import { useRef, useState } from "react";
import {
  AdaptivePopover,
  type AdaptivePopoverAlign,
} from "./AdaptivePopover";
import { Button } from "./Button";
import { StorySurface } from "./storybook-utils";

const meta = {
  title: "UI/AdaptivePopover",
  component: AdaptivePopover,
} satisfies Meta<typeof AdaptivePopover>;

export default meta;
type Story = StoryObj<typeof meta>;

function AdaptivePopoverDemo({
  align = "start",
  matchTriggerWidth = false,
}: {
  align?: AdaptivePopoverAlign;
  matchTriggerWidth?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLDivElement>(null);

  return (
    <StorySurface className="w-[380px]">
      <div
        ref={triggerRef}
        className={matchTriggerWidth ? "w-full" : "inline-block"}
      >
        <Button
          variant="outline"
          className={matchTriggerWidth ? "w-full justify-between" : undefined}
          onClick={() => setOpen((prev) => !prev)}
        >
          <span>Open Adaptive Overlay</span>
        </Button>
      </div>

      <AdaptivePopover
        triggerRef={triggerRef}
        open={open}
        onOpenChange={setOpen}
        align={align}
        matchTriggerWidth={matchTriggerWidth}
        mobileTitle="Quick Actions"
      >
        <div className="space-y-2">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            Responsive Container
          </p>
          <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            Renders a portaled auto-flipping floating panel on desktop (640px+)
            and automatically switches to a touch-friendly BottomSheet on
            mobile screens.
          </p>
          <div className="pt-2">
            <Button size="sm" onClick={() => setOpen(false)}>
              Done
            </Button>
          </div>
        </div>
      </AdaptivePopover>
    </StorySurface>
  );
}

export const Default: Story = {
  args: {
    triggerRef: { current: null },
    open: false,
    onOpenChange: () => {},
    children: null,
  },
  render: () => <AdaptivePopoverDemo />,
};

export const MatchTriggerWidth: Story = {
  args: {
    triggerRef: { current: null },
    open: false,
    onOpenChange: () => {},
    children: null,
  },
  render: () => <AdaptivePopoverDemo matchTriggerWidth />,
};

export const AlignEnd: Story = {
  args: {
    triggerRef: { current: null },
    open: false,
    onOpenChange: () => {},
    children: null,
  },
  render: () => <AdaptivePopoverDemo align="end" />,
};
