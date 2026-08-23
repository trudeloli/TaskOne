# CLAUDE.md — apps/api

Scoped guidance for the NestJS backend. See the [repo-root CLAUDE.md](../../CLAUDE.md) for monorepo-wide commands, conventions, product context, and architecture overview.

## Prisma

Client generator output is `src/generated/prisma` (custom TS-source generator, gitignored). `PrismaService` (`src/prisma/prisma.service.ts`) wraps `PrismaClient` with the `PrismaPg` driver adapter and implements `OnModuleInit`/`OnModuleDestroy` (`$connect`/`$disconnect`); `main.ts` calls `app.enableShutdownHooks()` so destroy actually fires.

**Gotcha:** after any `prisma/schema.prisma` change, run `npx prisma generate` explicitly. `prisma migrate dev` did not reliably regenerate the client in this setup (custom TS-source generator output + `prisma.config.ts`) — a stale client silently throws `PrismaClientKnownRequestError: table does not exist` at runtime rather than failing typecheck.

```bash
npx prisma migrate dev --name <change>   # create + apply a migration
npx prisma generate                       # always run explicitly — see gotcha above
```

**Gotcha:** `nest start --watch` can crash on Windows during its own restart cycle — `taskkill` fails to find the old PID, throws uncaught, and the whole dev server dies (port freed, so `curl localhost:8000` just hangs/refuses). Not a code bug: kill whatever's on the port and restart `npm run dev` — `Get-NetTCPConnection -LocalPort 8000 | Select -Expand OwningProcess | % { Stop-Process -Id $_ -Force }`.

## Auth

`src/auth/auth.ts` exports the `better-auth` server instance — email+password, the `organization` plugin (this is the multi-tenant model: organization = tenant), Prisma adapter — wired into Nest via `@thallesp/nestjs-better-auth`'s `AuthModule.forRoot({ auth })` in `app.module.ts`. Routes mount at `/api/auth/*`. **The global `AuthGuard` protects every route by default** — new controllers/routes need `@AllowAnonymous()` (see `AppController`) to be public, `@OptionalAuth()` for session-if-present, or nothing for session-required. `main.ts` needs `bodyParser: false` in `NestFactory.create()` for this to work.

`auth.ts` loads `.env.local` itself via `dotenv` (`config({ path: ".env.local", quiet: true })`) before constructing anything, independent of `ConfigModule` — static imports evaluate before `app.module.ts`'s own body runs, so `ConfigModule.forRoot()` hasn't loaded env vars yet by the time `auth.ts` needs them. Don't refactor this to use `ConfigService` without accounting for that ordering.

`trustedOrigins` in `auth.ts` is `[WEB_URL, "<scheme>://*.<host>"]` — tenant is resolved via URL subdomain (e.g. `norcoption.localhost:3000`, see `apps/web/lib/tenant.ts`). **Gotcha:** `@thallesp/nestjs-better-auth`'s automatic CORS doesn't support wildcard origins on the Express adapter (only Fastify) — it's disabled (`disableTrustedOriginsCors: true` in `app.module.ts`) and replaced with manual `app.enableCors()` in `main.ts` using a small glob-to-regex matcher.

Tenant-scoped controller pattern (see `src/tasks/`): `@RequireActiveOrg()` on the controller + `@Session() session: UserSession<typeof auth>` in each handler → `session.session.activeOrganizationId` is the tenant id, `session.user` the better-auth user. Both come straight from `@thallesp/nestjs-better-auth`, no repo-local wrapper. Every service method should take `organizationId` and scope *every* Prisma `where` by it — including the existence check before `update`/`delete`, not just an after-the-fact check — since a bare `findFirst({ where: { id } })` would let one tenant probe another tenant's ids.

**Gotcha:** a decorated controller method param typed with an imported type (e.g. `UserSession`) must use `import type { UserSession } from "..."` — a regular import fails `tsc` with `TS1272`, because `isolatedModules` + `emitDecoratorMetadata` are both set (`@workspace/typescript-config/base.json`).

**Gotcha:** a tenant subdomain (`norcoption.localhost`) is a different *site* than bare `localhost` for `SameSite=Lax` cookies — the session cookie silently won't be sent on the request right after sign-in (fails with generic `{code:"UNAUTHORIZED"}`, not a CORS error). Fixed via `auth.ts`'s `advanced: { useSecureCookies: true, crossSubDomainCookies: { enabled: true }, defaultCookieAttributes: { sameSite: "none", secure: true } }` — Chrome treats `*.localhost` as a secure context even over plain http, so this works in dev without HTTPS.

Required env vars (`.env.local`, gitignored via `.env*.local` at repo root): `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `WEB_URL`, `PORT`. `.env.example` has placeholders.

## Validation & API contracts

DTOs use `class-validator`/`class-transformer`; `main.ts` registers a global `ValidationPipe({ whitelist: true, transform: true })` — follow this for new DTOs rather than hand-rolling validation. `whitelist: true` also strips any client-supplied field a DTO doesn't declare (e.g. a smuggled `organizationId`).

`src/swagger.ts`'s `setupSwagger(app)` (called from `main.ts`) exposes `/docs` (Swagger UI) and `/docs-json` (raw OpenAPI document) on the normal dev server — no separate export script or second Nest bootstrap (would risk the same ESM/WASM issues noted below for Jest). `nest-cli.json`'s `compilerOptions.plugins: ["@nestjs/swagger"]` auto-infers schema from `class-validator`-decorated DTOs, so DTOs don't need redundant `@ApiProperty()`. `packages/contracts` is generated from `/docs-json` — see root `CLAUDE.md`.

## Testing

**Gotcha:** `test`/`test:cov`/`test:watch`/`test:e2e` scripts all run with `cross-env NODE_OPTIONS=--experimental-vm-modules` — required because `@thallesp/nestjs-better-auth` ships ESM-only (no CJS build) and Prisma 7's client engine dynamically `import()`s its WASM query compiler; both break under Jest's default CJS transform otherwise.

`e2e` config lives at `test/jest-e2e.json` (separate from `package.json`'s `jest` block for unit tests) — both need the `moduleNameMapper` for `.js`-suffixed relative imports (Prisma 7's generated client uses NodeNext-style specifiers `ts-jest` doesn't resolve by default) and the VM-modules flag above; keep them in sync if either changes.
