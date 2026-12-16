# Testing

## Tools

- [Vitest](https://vitest.dev/) with jsdom and Testing Library runs the suites in `test/`.
- Coverage is collected with V8 (`@vitest/coverage-v8`) over `src/` (except `src/main.tsx`).
- [Playwright](https://playwright.dev/) runs `e2e/` on Chromium against the production build (`vite preview`).
- [axe-core](https://github.com/dequelabs/axe-core) scans every route in `e2e/routes.ts` (`e2e/a11y.spec.ts`).
- [Lighthouse CI](https://github.com/GoogleChrome/lighthouse-ci) measures `dist/` 3 times (`lighthouserc.json`).

## Commands

```sh
npm test                            # vitest run --coverage
npx vitest                          # watch mode while developing
npm run build && npm run e2e        # end-to-end and accessibility suites
npm run check                       # every gate, in order
```

## Rules

- Coverage must stay at or above 80 % for lines, branches, functions and statements (`vitest.config.ts`).
  Lowering the thresholds is not allowed.
- Test observable behavior through the accessible DOM: roles, labels and visible text, not class names.
- Every route is listed in `e2e/routes.ts`; the end-to-end suite loads each one without console errors and the
  accessibility suite allows zero serious or critical axe violations on each one.
- Lighthouse budgets are asserted on the median of 3 runs: performance at least 0.9, accessibility, best
  practices and SEO at least 0.95, and at most 150 kB of JavaScript transferred.
- Each bug fix adds a test that fails without the fix.
- Tests are deterministic: no network beyond the local preview server, no real clock or randomness without
  injection, no shared state between tests.

## Reports

Coverage goes to `coverage/`, Lighthouse results to `.lighthouseci/` and Playwright failures to `test-results/`.
All are ignored by git.
