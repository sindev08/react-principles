import type { Meta, StoryObj } from "@storybook/react";
import { StorySurface } from "./storybook-utils";
import { ViewportGuide } from "./ViewportGuide";

const meta = {
  title: "UI/ViewportGuide",
  component: ViewportGuide,
  args: {
    aspectRatio: "9/16",
    showGrid: true,
    showSafeZones: true,
    toolbar: true,
  },
} satisfies Meta<typeof ViewportGuide>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <StorySurface className="flex w-[380px] justify-center">
      <ViewportGuide {...args} size="sm">
        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 p-6 text-center text-white">
          <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 font-mono text-[11px]">
            9:16 Safe Frame
          </span>
          <p className="mt-3 text-base font-bold">Keep headlines inside center guides</p>
        </div>
      </ViewportGuide>
    </StorySurface>
  ),
};

export const LandscapeBroadcast: Story = {
  render: () => (
    <StorySurface className="w-[560px]">
      <ViewportGuide aspectRatio="16/9" size="md" showGrid showSafeZones toolbar gridColor="light">
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-r from-slate-900 to-indigo-950 text-sm font-semibold text-white">
          16:9 Broadcast Viewport
        </div>
      </ViewportGuide>
    </StorySurface>
  ),
};
