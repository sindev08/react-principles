# ui/

Design system primitives inspired by shadcn/ui conventions, implemented as custom components in this repo.

## What Goes Here

Reusable, stateless UI components that are part of the design system. These are building blocks, not feature components.

## Rules

- Components here must be **stateless** — no API calls, no business logic
- Maintain source components directly in `src/ui`, register metadata in `src/lib/ui-registry.json`, and run `node scripts/sync-registry.mjs` (or `pnpm build:cli`) to regenerate CLI templates and `src/lib/ui-templates.generated.ts`
- Use `cn()` utility from `@/shared/utils/cn` for conditional class names (`sync-registry.mjs` rewrites this to `@/lib/utils` when exporting to user projects)
- Avoid external icon libraries inside `src/ui/*.tsx` — use clean inline `<svg>` so CLI installs stay zero-dependency
- PascalCase filenames matching the component name: `Button.tsx` → `<Button />`

## Difference from shared/components/

| `ui/` | `shared/components/` |
|-------|----------------------|
| Stateless primitives (Button, Input, Card) | Stateful shared components (ErrorBoundary, LoadingScreen) |
| Design system building blocks | Cross-feature composite components |
| No props beyond styling/variant | Can have business-related props |
