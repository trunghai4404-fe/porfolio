# TrungHai. / Portfolio

Personal portfolio for **Lê Hồng Trung Hải** (`TrungHai.`), Software Engineer.

## Prerequisites

- **Node.js**: `>=20.9.0` (verified on `v26.13.1`)
- **pnpm**: `10.33.4` (`packageManager` pinned in `package.json`)

## Local Setup & Commands

```powershell
# 1. Install dependencies from lockfile
pnpm install --frozen-lockfile

# 2. Start development server
pnpm dev

# 3. Quality checks, unit tests & production build
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm start
```

## Architecture & Dependency Rules

Strict one-way dependency flow enforced by ESLint (`no-restricted-imports`) in `eslint.config.mjs`:

`src/app` → `src/features` → `src/shared` → `src/core`

- **`src/core/`**: Pure TypeScript domain logic, i18n route/slug helpers, Zod schemas, and `server-only` config/filesystem loaders. Must never import React, UI components, `shared`, `features`, `app`, or Three.js.
- **`src/shared/`**: Reusable UI primitives, layout shells, motion wrappers, and class utilities (`cn`). May import `core`, never `features` or `app`.
- **`src/features/`**: Domain feature slices (e.g. `hero`, `experience`, `projects`, `resume`, `contact`). May import `shared` and `core`, never `app` or another feature's internals. Three.js is strictly isolated to `src/features/hero/scene/`.
- **`src/app/`**: Next.js App Router routes, layouts, metadata, and page composition. Never imports Three.js directly.

### Adding a New Feature

1. Put typed schemas, loaders, or route helpers in `src/core/` (mark filesystem/env modules with `import "server-only";`).
2. Create a kebab-case folder in `src/features/<feature-name>/` with Server Components by default; isolate interactive islands into small `"use client"` components.
3. Compose features in `src/app/` pages and pass serializable props from Server Components.

### Testing Conventions

- Unit & component tests live in `tests/unit/**/*.test.{ts,tsx}` and run once via `pnpm test` (`vitest run`).
- Test behavior and negative/edge cases (invalid locales, path traversal, unsafe URL protocols) rather than implementation details.
- Query DOM elements by accessible role (`getByRole`) with `@testing-library/react`.

## Environment Variables

Copy `.env.example` to `.env.local` if you need to override defaults. No secrets are required to run locally.

- `SITE_URL`: Canonical origin used in server metadata (default `http://localhost:3000`).
- `ALLOW_INDEXING`: Controls search engine indexing (`false` for local/preview).

## Project Status

- **Phase 01 (Setup)**: Completed Next.js App Router + TypeScript strict + Tailwind CSS + ESLint foundation with `pnpm`.
- **Phase 02 (Architecture & Tooling)**: Enforced `app → features → shared → core` import boundaries, added `server-only` config/fs helpers, typed locale/path/URL helpers, `.editorconfig`, and Vitest + RTL unit tests.

---

## Kit Reference (Local Only)

This workspace currently contains the local `portfolio-kit` engineering docs (`AGENTS.md`, `MASTER-PROMPT.md`, `ARCHITECTURE.md`, `DESIGN.md`, `CODING-RULES.md`, `phases/`, `assets/`, `prompts/`, `tools/`). These files are excluded via `.gitignore` and must not be published publicly without review.

- Run `node tools/check-kit.mjs` to validate kit seed data.
- See `docs/progress.md` and `docs/evidence/` for implementation logs.
