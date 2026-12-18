# lib/

Third-party configurations and clients — setup only, no business logic.

## What Goes Here

Configuration and initialization for external libraries used across the entire app.

## Files

| File | Purpose |
|------|---------|
| `api-client.ts` | Custom fetch-based `createApiClient` factory with typed request helpers and error handling |
| `endpoints.ts` | Centralized API endpoint definitions |
| `query-client.ts` | TanStack Query global config (`staleTime`, `gcTime`, retry defaults) |
| `query-keys.ts` | Centralized query key factory for consistent cache management |
| `ui-registry.json` | Canonical metadata registry for copy-paste UI Kit components and CLI dependencies |

## Rules

- No business logic here — only configuration, shared factories, and registry metadata
- Use `createApiClient` from `api-client.ts` rather than creating ad-hoc fetch wrappers or external HTTP clients
- All query keys must go through the factory in `query-keys.ts` — no inline string keys

## query-keys.ts Pattern

```ts
// lib/query-keys.ts
export const queryKeys = {
  users: {
    all: ['users'] as const,
    list: (params: UserListParams) => ['users', 'list', params] as const,
    detail: (id: string) => ['users', 'detail', id] as const,
  },
}
```
