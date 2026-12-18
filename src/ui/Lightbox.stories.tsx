import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Button } from "./Button";
import { Lightbox, type LightboxImage } from "./Lightbox";
import { StorySurface } from "./storybook-utils";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function createSvgArtwork(label: string, subtitle: string, bgFrom: string, bgTo: string): string {
  const safeLabel = escapeXml(label);
  const safeSubtitle = escapeXml(subtitle);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="640" viewBox="0 0 960 640">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${bgFrom}" />
        <stop offset="100%" stop-color="${bgTo}" />
      </linearGradient>
    </defs>
    <rect width="960" height="640" rx="28" fill="url(#g)" />
    <circle cx="800" cy="140" r="180" fill="rgba(255,255,255,0.08)" />
    <circle cx="160" cy="520" r="220" fill="rgba(255,255,255,0.06)" />
    <rect x="72" y="72" width="816" height="496" rx="20" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="2" />
    <text x="112" y="296" fill="#ffffff" font-family="system-ui, sans-serif" font-size="46" font-weight="800">${safeLabel}</text>
    <text x="112" y="352" fill="rgba(255,255,255,0.82)" font-family="system-ui, sans-serif" font-size="24">${safeSubtitle}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const GALLERY_ITEMS: LightboxImage[] = [
  {
    src: createSvgArtwork("01 / Edge Topology", "Global CDN & regional compute nodes", "#1e1b4b", "#4338ca"),
    alt: "Edge topology diagram",
    title: "Edge Compute Topology",
    description: "Multi-region request routing with sub-25ms cold starts",
  },
  {
    src: createSvgArtwork("02 / Query Pipeline", "Stale-while-revalidate cache lifecycle", "#0f172a", "#0369a1"),
    alt: "Query pipeline diagram",
    title: "Server-State Cache Flow",
    description: "Optimistic mutations paired with targeted query invalidation",
  },
  {
    src: createSvgArtwork("03 / Design Tokens", "Semantic surface & contrast hierarchy", "#14532d", "#0f766e"),
    alt: "Design tokens chart",
    title: "Tailwind v4 Token Matrix",
    description: "Zero-runtime custom properties across light and dark themes",
  },
];

const meta = {
  title: "UI/Lightbox",
  component: Lightbox,
  args: {
    open: false,
    onClose: () => {},
  },
} satisfies Meta<typeof Lightbox>;

export default meta;
type Story = StoryObj<typeof meta>;

function SingleImageDemo() {
  const [open, setOpen] = useState(false);
  const item = GALLERY_ITEMS[0];

  return (
    <StorySurface className="w-[380px] space-y-3">
      <Button onClick={() => setOpen(true)}>Inspect Architecture Diagram</Button>
      <Lightbox
        open={open}
        onClose={() => setOpen(false)}
        src={item?.src}
        alt={item?.alt}
        title={item?.title}
        description={item?.description}
        showDownload
      />
    </StorySurface>
  );
}

function GalleryDemo() {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);

  return (
    <StorySurface className="w-[520px] space-y-3">
      <div className="grid grid-cols-3 gap-3">
        {GALLERY_ITEMS.map((img, idx) => (
          <button
            key={img.title}
            type="button"
            onClick={() => {
              setIndex(idx);
              setOpen(true);
            }}
            className="overflow-hidden rounded-xl border border-slate-200 transition-transform hover:scale-[1.02] dark:border-[#1f2937]"
          >
            <img src={img.src} alt={img.alt ?? ""} className="aspect-[3/2] w-full object-cover" />
          </button>
        ))}
      </div>
      <Lightbox
        open={open}
        onClose={() => setOpen(false)}
        images={GALLERY_ITEMS}
        currentIndex={index}
        onIndexChange={setIndex}
      />
    </StorySurface>
  );
}

function FooterSlotDemo() {
  const [open, setOpen] = useState(false);
  const item = GALLERY_ITEMS[1];

  return (
    <StorySurface className="w-[380px]">
      <Button variant="outline" onClick={() => setOpen(true)}>
        Review Attachment with Footer
      </Button>
      <Lightbox
        open={open}
        onClose={() => setOpen(false)}
        src={item?.src}
        alt={item?.alt}
        title="Attachment Review #INV-882"
        description="Double-click image to zoom 200% or press R to rotate"
        footer={
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs text-slate-300">SHA-256 checksum verified</span>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="ghost" onClick={() => setOpen(false)}>
                Dismiss
              </Button>
              <Button size="sm" onClick={() => setOpen(false)}>
                Approve Asset
              </Button>
            </div>
          </div>
        }
      />
    </StorySurface>
  );
}

export const Default: Story = {
  render: () => <SingleImageDemo />,
};

export const MultiImageGallery: Story = {
  render: () => <GalleryDemo />,
};

export const WithFooterActions: Story = {
  render: () => <FooterSlotDemo />,
};
