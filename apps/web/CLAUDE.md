# CLAUDE.md — apps/web

Scoped guidance for the Next.js frontend. See the [repo-root CLAUDE.md](../../CLAUDE.md) for monorepo-wide commands, conventions, product context, and architecture overview.

## ⚠️ This is not the Next.js you know

This project pins `next@16.2.6`, a version well ahead of your training data — APIs, conventions, and file structure may differ from what you expect. Before writing or modifying any App Router code, **read the relevant guide in `node_modules/next/dist/docs/`** (organized as `01-app`, `02-pages`, `03-architecture`, `04-community`). Heed any deprecation notices you find there. Docs files also carry inline "AI agent hint" comments pointing to specific pages for specific tasks (e.g. slow client-side navigation) — follow those pointers rather than relying on memorized Next.js behavior.

## Auth client

`lib/auth-client.ts` is the better-auth client (`better-auth/react` + `organizationClient`), pointed at `NEXT_PUBLIC_API_URL` (env var, see `.env.local`) with `fetchOptions: { credentials: "include" }` for cross-origin cookies against `apps/api` — this round-trip is verified working (cookie set + read back via `/api/auth/get-session`) in a real browser. See `apps/api/CLAUDE.md` for the server side (guard behavior, `trustedOrigins`, required env vars).

Required env vars (`.env.local`): `NEXT_PUBLIC_API_URL` (the API origin above) and `NEXT_PUBLIC_APP_DOMAIN` (the root domain tenant subdomains sit under, e.g. `localhost:3000` — used by `lib/tenant.ts`'s `getTenantSlug()`).

## Gotchas

**`tsconfig.json` sets `declaration: false` / `declarationMap: false`**, overriding the shared `@workspace/typescript-config/base.json`. Even with `noEmit: true`, `tsc` still validates that every exported type can be named for a declaration file — better-auth's inferred client type (with plugins) is too complex, throwing TS2742. Apps don't produce consumable declarations anyway, so this is safe; don't remove the override without checking new complex-inferred-type exports first.

**Gotcha:** dynamic-route `params` (and `searchParams`) are `Promise`s in this version, same as `cookies()`/`headers()` — type them `params: Promise<{ id: string }>` and `await params` inside an `async function Page(...)`.

**Gotcha:** `@phosphor-icons/react`'s default export is client-only (needs React context) — importing an icon into a Server Component (no `"use client"`) throws/breaks unless you use the `@phosphor-icons/react/ssr` subpath instead, e.g. `import { ArrowLeftIcon } from "@phosphor-icons/react/ssr"`.

**Gotcha:** browser-only APIs (`window`, `document`, `localStorage`) called directly in a Client Component's render body — not inside a handler or `useEffect` — crash SSR, since Client Components still render server-side for the initial HTML. `lib/tenant.ts`'s `getTenantSlug()` guards with `typeof window === "undefined"`; reuse that pattern for any new browser-API helper that might get called from a render body, not just event handlers.

better-auth's react client auto-generates a `use${Capitalize(atomKey)}` hook for every atom a plugin exposes — the `organization` plugin's `activeOrganization` atom is `authClient.useActiveOrganization()`, `listOrganizations` is `useListOrganizations()`, etc. No wiring needed; check `node_modules/better-auth/dist/plugins/<plugin>/client.d.mts` for the atom names when adding auth-related UI.

**Gotcha:** the better-auth session cookie is **not** actually broadened to `.localhost` in this dev setup, despite `crossSubDomainCookies` being enabled (see `apps/api/CLAUDE.md`) — it ends up scoped to the exact host that issued it (`localhost`, from `NEXT_PUBLIC_API_URL`). That's irrelevant for any request whose *target* is `localhost:8000` (client-side `authClient`/`fetch(..., {credentials:"include"})` calls all work fine, from any tenant subdomain) but means a Server Component's own incoming request — `norcoption.localhost:3000/...` — never carries that cookie, so forwarding `headers().get("cookie")` to a server-side `fetch()` call to `apps/api` silently gets `401`s (confirmed by logging the forwarded header: it only ever contained Next's own `__next_hmr_refresh_hash__`, never the session cookie). **Fetch tenant-scoped data from a Client Component** (`fetch(url, { credentials: "include" })`, same as `auth-client.ts`) instead of a Server Component forwarding cookies — see `app/(protected)/tasks/tasks-list-client.tsx` for the pattern. Revisit this if `crossSubDomainCookies` is ever given an explicit `domain` in `apps/api/src/auth/auth.ts`.
