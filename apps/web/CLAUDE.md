# CLAUDE.md — apps/web

Scoped guidance for the Next.js frontend. See the [repo-root CLAUDE.md](../../CLAUDE.md) for monorepo-wide commands, conventions, product context, and architecture overview.

## ⚠️ This is not the Next.js you know

This project pins `next@16.2.6`, a version well ahead of your training data — APIs, conventions, and file structure may differ from what you expect. Before writing or modifying any App Router code, **read the relevant guide in `node_modules/next/dist/docs/`** (organized as `01-app`, `02-pages`, `03-architecture`, `04-community`). Heed any deprecation notices you find there. Docs files also carry inline "AI agent hint" comments pointing to specific pages for specific tasks (e.g. slow client-side navigation) — follow those pointers rather than relying on memorized Next.js behavior.

## Auth client

`lib/auth-client.ts` is the better-auth client (`better-auth/react` + `organizationClient`), pointed at `NEXT_PUBLIC_API_URL` (env var, see `.env.local`) with `fetchOptions: { credentials: "include" }` for cross-origin cookies against `apps/api` — this round-trip is verified working (cookie set + read back via `/api/auth/get-session`) in a real browser. See `apps/api/CLAUDE.md` for the server side (guard behavior, `trustedOrigins`, required env vars).

## Gotchas

**`tsconfig.json` sets `declaration: false` / `declarationMap: false`**, overriding the shared `@workspace/typescript-config/base.json`. Even with `noEmit: true`, `tsc` still validates that every exported type can be named for a declaration file — better-auth's inferred client type (with plugins) is too complex, throwing TS2742. Apps don't produce consumable declarations anyway, so this is safe; don't remove the override without checking new complex-inferred-type exports first.
