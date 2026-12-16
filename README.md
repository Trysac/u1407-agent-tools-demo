# agent-tools-demo

[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![CI](https://github.com/Trysac/u1407-agent-tools-demo/actions/workflows/ci.yml/badge.svg)](https://github.com/Trysac/u1407-agent-tools-demo/actions/workflows/ci.yml)

Web assistant with a tool-using agent over a demo orders API, human confirmation before actions, traces and evals

Live demo: published to GitHub Pages from `main` by `.github/workflows/pages.yml`.

## Problem

Describe in two or three sentences the concrete problem this app solves, who hits it, and why existing tools do
not solve it well. Keep it factual; link to an issue or decision record when there is one.

## Usage

Open the live demo, type a name and press **Greet**: the page answers `Hello, <name>!` below the form. Replace this
section with the real app's main flow.

## Development

```sh
npm install
npx playwright install chromium   # browser for the end-to-end, accessibility and Lighthouse gates
npm run dev                       # local server with hot reload
npm run check                     # every gate
```

Requires Node.js 22.12 or newer. See [AGENTS.md](AGENTS.md) for the full command list and
[CONTRIBUTING.md](CONTRIBUTING.md) for the workflow.

## License

[MIT](LICENSE) © 2026 Miguel Gomez
