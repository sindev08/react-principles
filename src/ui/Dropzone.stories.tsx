import type { Meta, StoryObj } from "@storybook/react";
import { Dropzone } from "./Dropzone";
import { StorySurface } from "./storybook-utils";

const meta = {
  title: "UI/Dropzone",
  component: Dropzone,
  args: {
    label: "Cover image",
    description: "Recommended 1200x630px social preview image.",
    accept: "image/png,image/jpeg,image/webp",
    maxSizeBytes: 5 * 1024 * 1024,
  },
  render: (args) => (
    <StorySurface className="w-[420px]">
      <Dropzone {...args} />
    </StorySurface>
  ),
} satisfies Meta<typeof Dropzone>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const DocumentUpload: Story = {
  args: {
    label: "Import Guest CSV",
    description: "Upload a comma-separated list of attendees.",
    accept: ".csv,.pdf",
    maxSizeBytes: 2 * 1024 * 1024,
  },
};

export const Compact: Story = {
  args: {
    label: "Avatar",
    compact: true,
    accept: "image/*",
    maxSizeBytes: 2 * 1024 * 1024,
  },
};

export const UploadingProgress: Story = {
  args: {
    label: "Hero banner",
    previewUrl:
      "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='600' height='320'><rect width='100%' height='100%' fill='%234628F1'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' fill='white' font-family='sans-serif' font-size='22'>Preview Asset</text></svg>",
    isUploading: true,
    progress: 68,
  },
};

export const ErrorState: Story = {
  args: {
    label: "Verification PDF",
    accept: ".pdf",
    error: "Document signature could not be verified.",
  },
};

export const Sizes: Story = {
  render: () => (
    <StorySurface className="grid w-[440px] gap-4">
      <Dropzone size="sm" label="Small" accept="image/*" />
      <Dropzone size="md" label="Medium" accept="image/*" />
      <Dropzone size="lg" label="Large" accept="image/*" />
    </StorySurface>
  ),
};
