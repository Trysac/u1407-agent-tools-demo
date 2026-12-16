# Stack

## Used

| Tool | Purpose | Why |
|---|---|---|
| TypeScript (strict) | Language and type checking | Typed components and logic. |
| React | UI | The only runtime dependency. |
| Vite + `@vitejs/plugin-react` | Dev server and production build | Fast builds, static output. |
| Vitest + jsdom + Testing Library | Unit and component tests | Shares Vite's config; tests through the accessible DOM. |
| Playwright (Chromium) | Browser tests | Real browser against the production build. |
| axe-core (`@axe-core/playwright`) | Accessibility checks | Standard WCAG rule engine. |
| Lighthouse CI | Performance and accessibility targets | Local run against the built page. |
| Biome | Lint and format | One tool for both, single config file. |
| gitleaks | Secret scanning | Standard scanner. |

## Discarded

| Tool | Why not |
|---|---|
| ESLint + Prettier | Two tools and several configs where Biome covers both. |
| Jest | Needs extra transforms for ESM and TypeScript; Vitest reuses the Vite config. |
| Cypress | Heavier install; Playwright also drives axe and supplies the Lighthouse browser. |
| Server-side rendering frameworks | Not needed for a static demo. |
