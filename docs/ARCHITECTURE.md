# Architecture

## Overview

`@trysac/agent-tools-demo` is a client-side web app built with Vite, React and TypeScript, served as static files.
Web assistant with a tool-using agent over a demo orders API, human confirmation before actions, traces and evals

## Modules

| Module | Responsibility |
|---|---|
| `src/main.tsx` | Mounts the app into `#root` in `index.html`. |
| `src/App.tsx` | The page: heading, form and result. |
| `src/greet.ts` | Pure logic behind the page, tested without a browser. |

Add a row when you add a module. Keep logic in plain modules and components thin, so most behavior is tested
without rendering.

## Boundaries

- Static front end only: no server, no secrets. Everything in the bundle is public.
- Runtime dependencies are limited to React; any addition is justified in [STACK.md](STACK.md).
- Every route is listed in `e2e/routes.ts`.

## Build and distribution

`npm run build` writes the production bundle to `dist/`. The gates build with the base path `/`; the Pages
workflow builds with `BASE_PATH=/<repository>/` and deploys `dist/` as the live demo.

## Decisions

Architectural decisions are recorded in [decisions/](decisions/), starting with
[0001](decisions/0001-record-architecture-decisions.md).
