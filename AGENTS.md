# AGENTS.md

Operating guide for humans and coding agents working on `@trysac/agent-tools-demo`, a Vite + React web app.

## Commands

| Purpose | Command |
|---|---|
| Install dependencies | `npm install` |
| Install the test browser | `npx playwright install chromium` |
| Local server with hot reload | `npm run dev` |
| Every quality gate (run before each commit) | `npm run check` |
| Lint and format check | `npm run lint` |
| Apply formatting | `npm run format` |
| Type check | `npm run typecheck` |
| Unit and component tests with coverage | `npm test` |
| Production build in `dist/` | `npm run build` |
| End-to-end and accessibility suites | `npm run e2e` (after `npm run build`) |

`npm run check` runs, in order and stopping at the first failure: Biome (lint + format), `tsc --noEmit`,
Vitest with coverage (80 % minimum for lines, branches, functions and statements), `vite build`, the
Playwright end-to-end suite on Chromium against `vite preview`, the axe accessibility suite (zero serious or
critical violations on every route in `e2e/routes.ts`), Lighthouse CI (performance, accessibility, best
practices and SEO scores and a JavaScript size budget, asserted on the median of 3 runs), the documentation
check (`docs-manifest.json`), gitleaks and `npm audit` of the runtime dependencies. Without gitleaks installed
it fails unless `FABRICA_ALLOW_MISSING_GITLEAKS=1` is set.

## Folder map

| Path | Contents |
|---|---|
| `src/` | App source. `src/main.tsx` mounts `src/App.tsx`; pure logic lives in plain `.ts` modules. |
| `public/` | Static files copied as is (favicon, robots.txt). |
| `test/` | Vitest suites (jsdom), one `*.test.ts(x)` per source module. |
| `e2e/` | Playwright suites. `routes.ts` lists every route; `a11y.spec.ts` is factory-owned. |
| `scripts/` | Gate runner (`check.mjs`) and docs check (`check-docs.mjs`). Factory-owned. |
| `docs/` | Architecture, testing, security, project record, stack and decision records. |
| `.github/` | CI wrapper, Pages deployment and Dependabot. Factory-owned. |
| `fabrica.json` | Install and check commands used by the factory. Factory-owned. |
| `docs-manifest.json` | Documentation files the docs check requires. Factory-owned. |

## Conventions

- TypeScript strict mode, ES modules, React function components. Imports inside `src/` omit the extension.
- Every route is listed in `e2e/routes.ts`, so the end-to-end and accessibility suites visit it.
- Every interactive element has an accessible name; forms use `<label>`; status messages use `role="status"`.
- Behavior changes start with a failing test.
- Conventional Commits (`feat:`, `fix:`, `docs:`, `test:`, `refactor:`, `chore:`); see CONTRIBUTING.md.
- User-visible changes are added to `CHANGELOG.md` under `Unreleased`.
- A new architectural decision gets a record in `docs/decisions/NNNN-title.md`.
- Runtime dependencies need a reason recorded in `docs/STACK.md`; every one ships to the browser.

## Limits

- Do not edit `.github/`, `fabrica.json`, `docs-manifest.json`, `scripts/`, `e2e/a11y.spec.ts`,
  `lighthouserc.json`, `playwright.config.ts` or `vite.config.ts`. They belong to the factory; propose changes
  in an issue instead.
- Never push to `main`; work on a branch and open a pull request.
- Never commit secrets, tokens or `.env` files, and never paste them into logs or prompts. Anything in the
  bundle is public.
- Do not lower coverage thresholds, Lighthouse budgets or accessibility rules to make a gate pass.
- Do not commit `node_modules/`, `dist/`, `coverage/`, `.lighthouseci/` or Playwright reports.
