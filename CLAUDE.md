# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Product context

TaskOne is a multi-tenant web app for planning/organizing tasks and subtasks in manufacturing environments (target: manufacturing SMBs, 5–100 employees, multiple fab processes). It's a scalable rebuild of a client's existing Microsoft Access app ("Task Manager") — treat that app's logic as the functional spec, not the target architecture. Pricing is per-module subscription, not per-seat, so data/entitlement models should key off tenant+module, not user licenses.

**`requis.pdf`** (repo root) is the client's working requirements doc: short-term scope (admin/viewer roles, task+subtask CRUD, a kiosk-style "viewer" mode for a shop-floor screen with no mouse/keyboard), the legacy Access schema (`tbl_Tasks` = jobs, `tbl_Operations` = subtasks, each subtask carrying independent `Active`/`State`/`Status` flags), and the job workflow it encodes. Read it before implementing task/operation domain logic. The user has said explicitly it is **not final** — expect table relations, fields, and even whole mechanisms (e.g. the `TopLevel` dependency chain) to be reworked for scalability rather than copied as-is.

## Commands

This is an npm workspaces + Turborepo monorepo. Run commands from the repo root; Turbo fans them out to each workspace.

```bash
npm install          # install all workspace dependencies
npm run dev           # turbo dev  — starts apps/web on its Next.js dev server
npm run build          # turbo build
npm run lint            # turbo lint  (eslint, flat config, "onlyWarn" — nothing fails the build)
npm run format           # turbo format  (prettier --write, tailwind class sorting)
npm run typecheck         # turbo typecheck  (tsc --noEmit per workspace)
npm run test           # turbo test  (currently only apps/api has tests — Jest)
```

Only `apps/api` has tests so far (Jest) — see `apps/api/CLAUDE.md` for its test-config gotchas.

To work on a single workspace directly, `cd` into it and run its own script (e.g. `cd apps/web && npm run typecheck`), or use Turbo filtering: `npx turbo build --filter=web`.

**Gotcha:** if `apps/web`'s dev server is already running, root `npm run dev` fails the *entire* Turbo run on the port conflict and kills the already-running `apps/api` dev process too (not just `web`). To restart one workspace, run its script directly (e.g. `cd apps/api && npm run dev`) rather than the root command.

### Adding shadcn/ui components

Components must be added from `apps/web` so they land in the shared `ui` package:

```bash
npx shadcn@latest add button -c apps/web
```

This places generated components in `packages/ui/src/components` regardless of which app the command was run from. Import them in apps via `@workspace/ui/components/<name>`.

## Architecture

Turborepo monorepo, npm workspaces (`apps/*`, `packages/*`).

- **`apps/web`** — the Next.js App Router application (port `3000`). Route-level code (pages, layouts, route handlers) lives here; consumes shared UI from `@workspace/ui`. See **[`apps/web/CLAUDE.md`](apps/web/CLAUDE.md)** for the Next.js version warning, the better-auth client, and its gotchas.

  **Tenant resolution & auth flow:** the tenant is the URL subdomain (`norcoption.localhost:3000` → org slug `norcoption`, parsed by `apps/web/lib/tenant.ts`'s `getTenantSlug()`). `app/auth/login` signs in, then calls `authClient.organization.setActive({ organizationSlug })` (validates the org exists AND the user is a member in one call) and `getSession()`, before redirecting to `/dashboard`. `app/(protected)/layout.tsx` wraps every protected route in `components/auth/session-guard.tsx`, which reactively watches `useSession()`/`useActiveOrganization()` and bounces to `/auth/login` on sign-out, session invalidation, or tenant mismatch — the last case is real, not hypothetical, because `crossSubDomainCookies` (see `apps/api/CLAUDE.md`) makes one session cookie valid across every tenant subdomain.
- **`apps/api`** — NestJS backend (port `8000`), Prisma (Postgres) + better-auth (email/password, `organization` plugin — this is the multi-tenant model). Uses the same shared `@workspace/eslint-config`/`@workspace/typescript-config` as the rest of the repo, with NestJS-specific additions layered on top (decorator support, `tseslint.configs.recommendedTypeChecked` for stricter type-aware linting). See **[`apps/api/CLAUDE.md`](apps/api/CLAUDE.md)** for Prisma/auth/testing details and gotchas.
- **`packages/ui`** (`@workspace/ui`) — the shared component library, structured as its own shadcn/ui install (has its own `components.json`, `postcss.config.mjs`, Tailwind entry at `src/styles/globals.css`). Exports are subpath-based (see `packages/ui/package.json` `exports` map): `@workspace/ui/components/*`, `@workspace/ui/hooks/*`, `@workspace/ui/lib/*`, `@workspace/ui/globals.css`. New shadcn components always get generated into this package (see above), never directly inside `apps/web`.

  `packages/ui` is synced to a claude.ai/design project ("TaskOne UI") via the `/design-sync` skill, so design work there uses the real components. Re-sync after adding/changing components with `node .ds-sync/resync.mjs --config .design-sync/config.json --node-modules ./node_modules --out ./ds-bundle` (re-stage `.ds-sync/` first — it's gitignored — per the command in `.design-sync/NOTES.md`). All sync-specific gotchas (CSS must be compiled before syncing, `.d.ts` prop extraction quirks, etc.) live in `.design-sync/NOTES.md` — read it before touching sync config.
- **`packages/eslint-config`** / **`packages/typescript-config`** — shared, non-buildable config packages. `eslint-config` exposes flat configs (`base.js`, `next.js`, `react-internal.js`) consumed as `@workspace/eslint-config/*`; `typescript-config` exposes `base.json` / `nextjs.json` / `react-library.json` consumed as `@workspace/typescript-config/*`. Each app/package's own `eslint.config.js` / `tsconfig.json` just re-exports/extends one of these — check the shared file, not the local one, when changing lint or TS rules repo-wide.
- **`packages/contracts`** (`@workspace/contracts`) — the OpenAPI contract shared between `apps/api` and `apps/web`. `openapi.json` and `src/types.ts` are **generated, not hand-written** — regenerate with `npm run generate --workspace=packages/contracts` while `apps/api`'s dev server is running (it fetches `/docs-json`, then runs `openapi-typescript`); output is committed to git. See `apps/api/CLAUDE.md` for how the OpenAPI doc itself is produced.

**Gotcha:** a brand-new `packages/<name>/package.json` isn't installable via `npm install <pkg> --workspace=<name>` until a root `npm install` runs first to register the new workspace — the scoped install otherwise no-ops with `npm warn workspaces ... but no workspace folder present` instead of erroring.

Two `components.json` files exist (`apps/web/components.json` and `packages/ui/components.json`) because `packages/ui` is a self-contained shadcn project; both point their `tailwind.css` at `packages/ui/src/styles/globals.css`, the single source of Tailwind config/tokens for the whole repo. Both apps use `iconLibrary: "phosphor"` (`@phosphor-icons/react`) and the `base-luma` shadcn style — stay consistent with these when adding UI.

**Gotcha:** `base-luma` means components use `@base-ui/react` primitives, not Radix. shadcn registry blocks can still ship Radix leftovers that typecheck but silently break at runtime — e.g. `data-[state=open]:` (use `data-popup-open:`) and `w-(--radix-*-trigger-width)` (use `w-(--anchor-width)`). Grep new component/block files for `radix` after adding them.

`apps/web/next.config.ts` sets `transpilePackages: ["@workspace/ui"]`, which is required for the app to consume the workspace UI package's TypeScript/JSX sources directly (no separate build step for `packages/ui`).

`turbo.json`'s `build` task caches both `.next/**` (apps/web) and `dist/**` (apps/api) outputs.

Theming is handled by `next-themes`; `apps/web/components/theme-provider.tsx` wraps it and also wires a global `d` keyboard shortcut to toggle light/dark (ignored while typing in an input/textarea/select/contentEditable).

Required env vars live per-workspace (`apps/api/.env.local`, `apps/web/.env.local`), gitignored via `.env*.local` at repo root; see each workspace's `CLAUDE.md` for the exact list.

## Conventions

- No semicolons, double quotes, 2-space indent, `es5` trailing commas (see `.prettierrc`). Prettier runs with `prettier-plugin-tailwindcss` for class sorting, and treats `cn`/`cva` calls as class-sorting targets.
- ESLint is flat-config (ESLint 9 / `typescript-eslint`), extended per-workspace from `@workspace/eslint-config`; the repo-wide rule set uses `eslint-plugin-only-warn`, so lint issues surface as warnings, not errors.

## Workflow

Feature branches merged into `main` via PR — not direct commits to `main` — for anything touching business logic or the data model. Trivial changes (config, docs, typos) can go straight to `main`. Once the repo is linked to Vercel, this also gets each branch a preview deployment to test against before merging.
