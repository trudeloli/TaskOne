# TaskOne

Application web multi-tenant pour planifier, organiser et afficher des tâches et sous-tâches en environnement manufacturier.

## À propos

TaskOne est une reconstruction évolutive de **Task Manager**, l'outil interne du client actuellement bâti sur Microsoft Access. L'objectif est d'en généraliser la logique pour en faire une application scalable, destinée aux PME manufacturières (5 à 100 employés, plusieurs procédés de fabrication) — Norcoption étant le client de référence.

Le modèle d'affaires vise des abonnements vendus par module plutôt que par utilisateur.

Les exigences détaillées (scope court-terme, schéma hérité de Task Manager, workflow des jobs) sont documentées dans [`requis.pdf`](./requis.pdf) — un document de travail du client, appelé à évoluer.

## État du projet

🚧 **Phase de fondation** — le monorepo est en place, mais aucune logique métier (tâches, sous-tâches, multi-tenant) n'est encore développée.

- [x] Monorepo Turborepo + npm workspaces
- [x] `apps/web` — squelette Next.js avec `@workspace/ui` (shadcn/ui) et thème clair/sombre
- [x] `apps/api` — squelette NestJS, aligné sur la config partagée (ESLint/TypeScript/Prettier)
- [x] Pipeline `build` / `lint` / `format` / `typecheck` / `test` unifié via Turbo
- [x] Base de données (Postgres + Prisma) branchée sur `apps/api`
- [x] Authentification (better-auth, email + mot de passe) et multi-tenant (plugin `organization`)
- [ ] Rôles applicatifs (admin / viewer) et permissions
- [ ] Modèle de données Tasks / Operations
- [ ] Mode viewer (affichage kiosque atelier)
- [ ] CRUD tâches et sous-tâches

## Stack technique

- **Frontend** — Next.js 16 (App Router), React 19, Tailwind CSS 4, shadcn/ui (style `base-luma`, icônes Phosphor)
- **Backend** — NestJS 11, Prisma 7 (Postgres), better-auth (email + mot de passe, plugin `organization`)
- **Monorepo** — Turborepo, npm workspaces
- **Langage** — TypeScript partout

## Structure

```
apps/
  web/      # frontend Next.js
  api/      # backend NestJS
packages/
  ui/                 # composants partagés (@workspace/ui)
  eslint-config/       # config ESLint partagée
  typescript-config/   # config TypeScript partagée
```

## Démarrage

```bash
npm install
npm run dev          # démarre apps/web et apps/api
```

Autres commandes (voir [`CLAUDE.md`](./CLAUDE.md) pour le détail) :

```bash
npm run build
npm run lint
npm run format
npm run typecheck
npm run test
```

## Documentation

- [`requis.pdf`](./requis.pdf) — exigences fonctionnelles et schéma hérité de Task Manager (document de travail, non final)
- [`CLAUDE.md`](./CLAUDE.md) — contexte technique et conventions du repo, à l'intention des sessions Claude Code
