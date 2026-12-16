# Stack

## Used

| Tool | Purpose | Why |
|---|---|---|
| TypeScript (strict) | Language and type checking | Typed components and logic. |
| React | UI | Widely known component model; the only runtime dependency. |
| Vite + `@vitejs/plugin-react` | Dev server and production build | Fast builds, static output for Pages. |
| Vitest + jsdom + Testing Library | Unit and component tests | Shares Vite's config; tests through the accessible DOM. |
| Playwright (Chromium) | End-to-end tests | Real browser against the production build. |
| axe-core (`@axe-core/playwright`) | Accessibility gate | Standard WCAG rule engine. |
| Lighthouse CI | Performance, accessibility, best practices and SEO budgets | Median of 3 runs reduces noise. |
| Biome | Lint and format | One fast tool for both, single config file. |
| gitleaks | Secret scanning | Standard scanner; runs locally and in CI. |
| GitHub Actions + Pages + Dependabot | CI, live demo and updates | Same gates as local, free static hosting. |

## Discarded

| Tool | Why not |
|---|---|
| ESLint + Prettier | Two tools and several configs where Biome covers both. |
| Jest | Needs extra transforms for ESM and TypeScript; Vitest reuses the Vite config. |
| Cypress | Heavier install; Playwright also drives axe and supplies the Lighthouse browser. |
| Server-side rendering frameworks | Unneeded for a static demo on Pages. |

Add a row whenever a dependency or tool is added or rejected.
