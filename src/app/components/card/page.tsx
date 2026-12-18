"use client";

import { useState } from "react";
import { DocsPageLayout, CliInstallBlock } from "@/features/docs/components";
import { CodeBlock } from "@/features/cookbook/components/CodeBlock";
import { cn } from "@/shared/utils/cn";
import { Card } from "@/ui/Card";
import { Button } from "@/ui/Button";
import { Badge } from "@/ui/Badge";
import type { CardSize, CardVariant } from "@/ui/Card";

const TOC_ITEMS = [
  { label: "Theme Preview", href: "#comparison" },
  { label: "Live Demo", href: "#demo" },
  { label: "Code Snippet", href: "#snippet" },
  { label: "Copy-Paste", href: "#copy-paste" },
  { label: "Props", href: "#props" },
];

const STORYBOOK_HREF = "https://storybook.reactprinciples.dev/?path=/story/ui-card--default";

const VARIANTS: CardVariant[] = ["default", "elevated", "flat", "interactive", "glass"];
const SIZES: CardSize[] = ["sm", "md", "lg"];

// Forced-theme card (no dark: prefix)
const FORCED = {
  light: {
    card: "bg-white border border-slate-200",
    title: "text-slate-900",
    desc: "text-slate-500",
    meta: "text-slate-400",
    divider: "border-slate-100",
    avatarBg: "bg-slate-100",
    avatarText: "text-slate-500",
    badgeRole: "bg-[#4628F1]/10 text-[#4628F1]",
    badgeActive: "bg-green-100 text-green-700",
    btn: "bg-[#4628F1] text-white",
    btnOutline: "border border-slate-300 text-slate-700",
  },
  dark: {
    card: "bg-[#161b22] border border-[#1f2937]",
    title: "text-white",
    desc: "text-slate-400",
    meta: "text-slate-500",
    divider: "border-[#1f2937]",
    avatarBg: "bg-[#1f2937]",
    avatarText: "text-slate-400",
    badgeRole: "bg-[#4628F1]/20 text-[#7c6ef5]",
    badgeActive: "bg-green-900/40 text-green-400",
    btn: "bg-[#4628F1] text-white",
    btnOutline: "border border-slate-600 text-slate-300",
  },
};

const CODE_SNIPPET = `import { Card } from "@/ui/Card";
import { Button } from "@/ui/Button";

<Card variant="elevated" size="md">
  <Card.Header>
    <Card.Title>Account Settings</Card.Title>
    <Card.Description>
      Manage your profile and preferences.
    </Card.Description>
  </Card.Header>
  <Card.Content>
    <p className="text-sm text-slate-600 dark:text-slate-400">
      Your account was last updated 3 days ago.
    </p>
  </Card.Content>
  <Card.Footer>
    <Button size="sm">Save changes</Button>
    <Button variant="ghost" size="sm">Cancel</Button>
  </Card.Footer>
</Card>

// Interactive & glass variants
<Card variant="interactive" size="sm" onClick={() => console.warn("selected")}>
  <Card.Header>
    <Card.Title>Deploy Target</Card.Title>
    <Card.Description>Click or press Enter to open</Card.Description>
  </Card.Header>
</Card>`;

const COPY_PASTE_SNIPPET = `"use client";

import {
  createContext,
  useContext,
  type HTMLAttributes,
  type KeyboardEvent,
} from "react";
import { cn } from "@/lib/utils";

export type CardVariant = "default" | "elevated" | "flat" | "interactive" | "glass";
export type CardSize = "sm" | "md" | "lg";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  size?: CardSize;
}

const CardSizeContext = createContext<CardSize>("md");

const CARD_VARIANT_CLASSES: Record<CardVariant, string> = {
  default: "bg-white dark:bg-[#161b22] border border-slate-200 dark:border-[#1f2937]",
  elevated: "bg-white dark:bg-[#161b22] border border-slate-200 dark:border-[#1f2937] shadow-lg shadow-slate-200/60 dark:shadow-black/30",
  flat: "bg-slate-50 dark:bg-[#0d1117] border border-transparent",
  interactive: "bg-white dark:bg-[#161b22] border border-slate-200 dark:border-[#1f2937] cursor-pointer transition-all duration-150 hover:-translate-y-0.5 hover:border-primary/40 dark:hover:border-primary/50 hover:shadow-md hover:shadow-slate-200/60 dark:hover:shadow-black/30 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40",
  glass: "bg-white/80 dark:bg-[#161b22]/80 backdrop-blur-md border border-slate-200/80 dark:border-[#1f2937]/80",
};

const CARD_SIZE_CLASSES: Record<CardSize, { header: string; content: string; footer: string }> = {
  sm: { header: "p-4 pb-2.5", content: "px-4 pb-3", footer: "px-4 pb-4 flex items-center gap-2" },
  md: { header: "p-6 pb-4", content: "px-6 pb-4", footer: "px-6 pb-6 flex items-center gap-3" },
  lg: { header: "p-8 pb-5", content: "px-8 pb-5", footer: "px-8 pb-8 flex items-center gap-4" },
};

export function Card({
  variant = "default",
  size = "md",
  className,
  children,
  onClick,
  onKeyDown,
  role,
  tabIndex,
  ...props
}: CardProps) {
  const isClickable = Boolean(onClick);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event);
    if (
      !event.defaultPrevented &&
      isClickable &&
      event.currentTarget === event.target &&
      (event.key === "Enter" || event.key === " ")
    ) {
      event.preventDefault();
      event.currentTarget.click();
    }
  }

  return (
    <CardSizeContext.Provider value={size}>
      <div
        role={role ?? (isClickable ? "button" : undefined)}
        tabIndex={tabIndex ?? (isClickable ? 0 : undefined)}
        onClick={onClick}
        onKeyDown={isClickable || onKeyDown ? handleKeyDown : undefined}
        className={cn(
          "rounded-xl",
          CARD_VARIANT_CLASSES[variant],
          isClickable &&
            variant !== "interactive" &&
            "cursor-pointer focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40",
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </CardSizeContext.Provider>
  );
}

Card.Header = function CardHeader({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  const size = useContext(CardSizeContext);
  return (
    <div className={cn(CARD_SIZE_CLASSES[size].header, className)} {...props}>
      {children}
    </div>
  );
};

Card.Title = function CardTitle({ className, children, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3 className={cn("text-base font-bold text-slate-900 dark:text-white leading-snug", className)} {...props}>
      {children}
    </h3>
  );
};

Card.Description = function CardDescription({ className, children, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={cn("mt-1 text-sm text-slate-500 dark:text-slate-400 leading-relaxed", className)} {...props}>
      {children}
    </p>
  );
};

Card.Content = function CardContent({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  const size = useContext(CardSizeContext);
  return (
    <div className={cn(CARD_SIZE_CLASSES[size].content, className)} {...props}>
      {children}
    </div>
  );
};

Card.Footer = function CardFooter({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  const size = useContext(CardSizeContext);
  return (
    <div className={cn(CARD_SIZE_CLASSES[size].footer, className)} {...props}>
      {children}
    </div>
  );
};`;

const PROPS_ROWS = [
  { component: "Card", prop: "variant", type: '"default" | "elevated" | "flat" | "interactive" | "glass"', default: '"default"', description: "Visual surface — bordered, elevated shadow, flat, interactive hover lift, or frosted glass." },
  { component: "Card", prop: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Controls Header, Content, and Footer padding density via context." },
  { component: "Card", prop: "onClick", type: "MouseEventHandler<HTMLDivElement>", default: "—", description: "Makes the card keyboard-accessible (role='button', tabIndex=0, Enter/Space activation)." },
  { component: "Card", prop: "className", type: "string", default: "—", description: "Additional CSS classes." },
  { component: "Card.Header", prop: "className", type: "string", default: "—", description: "Spacing wrapper for title + description." },
  { component: "Card.Title", prop: "className", type: "string", default: "—", description: "Renders as h3. Bold, dark text." },
  { component: "Card.Description", prop: "className", type: "string", default: "—", description: "Renders as p. Muted, secondary text." },
  { component: "Card.Content", prop: "className", type: "string", default: "—", description: "Main body area with horizontal padding." },
  { component: "Card.Footer", prop: "className", type: "string", default: "—", description: "Action row with flex + gap. Usually holds buttons." },
];

// ─── Forced-theme preview ─────────────────────────────────────────────────────

function ThemedCardPreview({ theme }: { theme: "light" | "dark" }) {
  const t = FORCED[theme];
  const bg = theme === "dark" ? "bg-[#0d1117]" : "bg-slate-50";

  return (
    <div className={cn("rounded-xl p-6", bg)}>
      <div className={cn("overflow-hidden rounded-xl", t.card)}>
        {/* Header */}
        <div className="p-6 pb-4">
          <div className="mb-3 flex items-center gap-3">
            <div className={cn("flex h-10 w-10 items-center justify-center rounded-full", t.avatarBg)}>
              <span className={cn("text-sm font-bold", t.avatarText)}>AJ</span>
            </div>
            <div>
              <p className={cn("text-sm font-bold", t.title)}>Alice Johnson</p>
              <p className={cn("text-xs", t.meta)}>alice@example.com</p>
            </div>
          </div>
          <div className="flex gap-2">
            <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", t.badgeRole)}>Admin</span>
            <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", t.badgeActive)}>Active</span>
          </div>
        </div>
        {/* Divider */}
        <div className={cn("mx-6 border-t", t.divider)} />
        {/* Footer */}
        <div className="flex gap-2 p-6 pt-4">
          <button type="button" className={cn("inline-flex h-7 items-center justify-center rounded-lg px-3 py-1.5 text-xs font-semibold", t.btn)}>Follow</button>
          <button type="button" className={cn("inline-flex h-7 items-center justify-center rounded-lg px-3 py-1.5 text-xs font-semibold", t.btnOutline)}>Message</button>
        </div>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function CardDocPage() {
  const [activeVariant, setActiveVariant] = useState<CardVariant>("default");
  const [activeSize, setActiveSize] = useState<CardSize>("md");
  const [selectedCard, setSelectedCard] = useState<string | null>(null);

  return (
    <DocsPageLayout tocItems={TOC_ITEMS}>
      <div className="max-w-4xl">
        {/* Breadcrumb */}
        <nav className="mb-8 flex items-center gap-2 text-sm font-medium text-slate-500">
          <span className="cursor-pointer transition-colors hover:text-primary">Components</span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="cursor-pointer transition-colors hover:text-primary">Layout</span>
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          <span className="text-slate-900 dark:text-white">Card</span>
        </nav>

        {/* Header */}
        <div className="mb-12">
          <h1 className="mb-4 text-4xl font-black tracking-tight text-slate-900 dark:text-white md:text-5xl">
            Card
          </h1>
          <p className="text-lg leading-relaxed text-slate-600 dark:text-slate-400">
            A flexible container for grouping related content. Uses a compound component
            pattern — compose Header, Content, and Footer independently with adaptive size density
            and five surface variants including interactive and frosted glass.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {["Compound Pattern", "Dark Mode", "5 Variants", "3 Sizes", "Composable"].map((tag) => (
              <span key={tag} className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 dark:border-[#1f2937] dark:bg-[#161b22] dark:text-slate-400">
                {tag}
              </span>
            ))}
          </div>
        </div>

        <CliInstallBlock name="card" />

        {/* 01 Theme Preview */}
        <section id="comparison" className="mb-16">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-primary/10 text-primary">
              <span className="text-sm font-bold">01</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Theme Preview</h2>
          </div>
          <p className="mb-8 leading-relaxed text-slate-600 dark:text-slate-400">
            A profile card rendered with forced light and dark styling — independent of
            the current app theme.
          </p>
          <div className="grid gap-6 lg:grid-cols-2">
            <div>
              <div className="mb-3 flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-amber-400 shadow-xs shadow-amber-300" />
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Light</span>
              </div>
              <ThemedCardPreview theme="light" />
            </div>
            <div>
              <div className="mb-3 flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-indigo-500 shadow-xs shadow-indigo-400" />
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Dark</span>
              </div>
              <ThemedCardPreview theme="dark" />
            </div>
          </div>
        </section>

        {/* 02 Live Demo */}
        <section id="demo" className="mb-16">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-primary/10 text-primary">
              <span className="text-sm font-bold">02</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Live Demo</h2>
          </div>
          <a
            href={STORYBOOK_HREF}
            target="_blank"
            rel="noopener noreferrer"
            className="animate-fade-in mb-4 flex w-full items-center gap-3 rounded-lg border border-[#FF4785]/20 bg-[#FF4785]/5 px-4 py-3 transition-opacity hover:opacity-80"
          >
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FF4785] opacity-75"></span>
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#FF4785]"></span>
            </span>
            <p className="flex-1 text-xs text-slate-500 dark:text-slate-400">Explore all variants and interactive states in Storybook.</p>
            <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-[#FF4785]">
              Open Storybook
              <span className="material-symbols-outlined text-[13px]">open_in_new</span>
            </span>
          </a>
          <div className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-xs dark:border-[#1f2937] dark:bg-[#161b22]">
            <div className="flex flex-wrap items-center gap-4">
              {/* Variant selector */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Variant</span>
                <div className="flex flex-wrap gap-1.5">
                  {VARIANTS.map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setActiveVariant(v)}
                      className={cn(
                        "rounded-lg px-3 py-1 text-xs font-semibold capitalize transition-all",
                        activeVariant === v
                          ? "bg-primary text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-[#1f2937] dark:text-slate-400 dark:hover:bg-[#2d3748]",
                      )}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>

              {/* Size selector */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Size</span>
                <div className="flex gap-1.5">
                  {SIZES.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setActiveSize(s)}
                      className={cn(
                        "rounded-lg px-3 py-1 text-xs font-semibold transition-all",
                        activeSize === s
                          ? "bg-primary text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-[#1f2937] dark:text-slate-400 dark:hover:bg-[#2d3748]",
                      )}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Cards grid */}
            <div
              className={cn(
                "grid gap-4 rounded-xl p-4 sm:grid-cols-3",
                activeVariant === "glass"
                  ? "bg-linear-to-br from-primary/15 via-slate-100 to-sky-100 dark:from-primary/20 dark:via-[#0d1117] dark:to-indigo-950/40"
                  : "bg-slate-50 dark:bg-[#0d1117]",
              )}
            >
              {/* Profile card */}
              <Card variant={activeVariant} size={activeSize}>
                <Card.Header>
                  <div className="mb-2 flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10">
                      <span className="text-xs font-bold text-primary">AJ</span>
                    </div>
                    <div>
                      <Card.Title className="text-sm">Alice Johnson</Card.Title>
                      <p className="text-xs text-slate-400 dark:text-slate-500">alice@example.com</p>
                    </div>
                  </div>
                  <div className="flex gap-1.5">
                    <Badge variant="info" size="sm">Admin</Badge>
                    <Badge variant="success" size="sm" dot>Active</Badge>
                  </div>
                </Card.Header>
                <Card.Footer className="pt-2">
                  <Button size="sm" className="flex-1">Follow</Button>
                  <Button variant="outline" size="sm" className="flex-1">Message</Button>
                </Card.Footer>
              </Card>

              {/* Interactive metric card */}
              <Card
                variant={activeVariant}
                size={activeSize}
                onClick={() => setSelectedCard("visitors")}
                className={cn(
                  selectedCard === "visitors" && "ring-2 ring-primary/40",
                )}
              >
                <Card.Content className="pt-6">
                  <div className="mb-3 flex items-start justify-between">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-100 dark:bg-green-900/30">
                      <span className="material-symbols-outlined text-[18px] text-green-600 dark:text-green-400">trending_up</span>
                    </div>
                    <span className="rounded-full bg-green-50 px-2 py-0.5 text-xs font-medium text-green-600 dark:bg-green-900/20 dark:text-green-400">
                      +12.5%
                    </span>
                  </div>
                  <p className="text-2xl font-black text-slate-900 dark:text-white">8,249</p>
                  <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">Monthly visitors</p>
                </Card.Content>
              </Card>

              {/* Notification card */}
              <Card variant={activeVariant} size={activeSize}>
                <Card.Header>
                  <div className="flex items-start gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                      <span className="material-symbols-outlined text-[16px] text-primary">notifications</span>
                    </div>
                    <div>
                      <Card.Title className="text-sm">New comment</Card.Title>
                      <Card.Description className="text-xs">Bob left a reply on your post.</Card.Description>
                    </div>
                  </div>
                </Card.Header>
                <Card.Footer className="pt-0">
                  <Button variant="ghost" size="sm" className="w-full text-xs">View thread</Button>
                </Card.Footer>
              </Card>
            </div>
          </div>
        </section>

        {/* 03 Code Snippet */}
        <section id="snippet" className="mb-16">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-primary/10 text-primary">
              <span className="text-sm font-bold">03</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Code Snippet</h2>
          </div>
          <CodeBlock filename="src/ui/Card.tsx" copyText={CODE_SNIPPET}>
            {CODE_SNIPPET}
          </CodeBlock>
          <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
            Flat exports seperti <code>CardHeader</code>, <code>CardContent</code>, dan
            lainnya tetap didukung untuk migrasi bertahap.
          </p>
        </section>

        {/* 04 Copy-Paste */}
        <section id="copy-paste" className="mb-16">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-primary/10 text-primary">
              <span className="text-sm font-bold">04</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Copy-Paste (Single File)</h2>
          </div>
          <p className="mb-4 text-sm text-slate-600 dark:text-slate-400">
            Snippet ini self-contained dan bisa dipindahkan ke project lain tanpa setup alias atau util tambahan.
          </p>
          <CodeBlock filename="Card.tsx" copyText={COPY_PASTE_SNIPPET}>
            {COPY_PASTE_SNIPPET}
          </CodeBlock>
        </section>

        {/* 05 Props */}
        <section id="props" className="mb-16">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-primary/10 text-primary">
              <span className="text-sm font-bold">05</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Props</h2>
          </div>
          <p className="mb-6 text-sm text-slate-600 dark:text-slate-400">
            All sub-components extend their corresponding HTML element attributes.
          </p>
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-[#1f2937]">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 dark:border-[#1f2937] dark:bg-[#161b22]">
                <tr>
                  {["Component", "Prop", "Type", "Default", "Description"].map((h) => (
                    <th key={h} className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white dark:divide-[#1f2937] dark:bg-[#0d1117]">
                {PROPS_ROWS.map((row, i) => (
                  <tr key={i} className="transition-colors hover:bg-slate-50 dark:hover:bg-[#161b22]">
                    <td className="px-4 py-3">
                      <code className="font-mono text-xs text-slate-500 dark:text-slate-400">{row.component}</code>
                    </td>
                    <td className="px-4 py-3">
                      <code className="font-mono text-xs font-semibold text-primary">{row.prop}</code>
                    </td>
                    <td className="max-w-[180px] px-4 py-3">
                      <code className="wrap-break-word font-mono text-xs text-slate-600 dark:text-slate-400">{row.type}</code>
                    </td>
                    <td className="px-4 py-3">
                      <code className="font-mono text-xs text-slate-500 dark:text-slate-400">{row.default}</code>
                    </td>
                    <td className="px-4 py-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {row.description}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </DocsPageLayout>
  );
}
