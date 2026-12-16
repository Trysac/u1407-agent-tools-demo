# agent-tools-demo

[![CI](https://github.com/Trysac/u1407-agent-tools-demo/actions/workflows/ci.yml/badge.svg)](https://github.com/Trysac/u1407-agent-tools-demo/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Web assistant with a tool-using agent over a demo orders API, human confirmation before actions, traces and evals.

Agent demos often call tools with no safeguards or visibility. This assistant answers questions about demo orders with tools, asks you to confirm before any action that changes data, shows a trace of every tool call and ships evals for tool choice and confirmation.

## Features

- Read tools (`find_order`, `list_orders`) and write tools (`cancel_order`, `refund_order`) over an in-memory mocked orders API.
- Write tools run only after an explicit approval in the UI. A thrown error, a rejected promise or any value other than `true` counts as a denial.
- A trace panel lists every step: model decision, tool, arguments, confirmation, status, result and duration.
- Keyless demo mode replays recorded model responses, so the static page needs no API key and no network.
- An eval suite of 10 fixed requests checks tool choice, confirmation behaviour and state changes against a threshold of 0.9.

## Quick start

```bash
npm install
npm run dev
```

Open the page and pick an example request such as `Cancel order A-1002`. The confirmation dialog appears before anything changes.

## Usage

The agent can be used without the UI:

```ts
import { runAgent } from "./src/agent";
import { createReplayModel } from "./src/model";
import { createOrderService } from "./src/orders";

const orders = createOrderService();
const confirm = async () => true; // the UI asks the user here
const model = createReplayModel();
const result = await runAgent({ request: "Cancel order A-1002", model, orders, confirm });
console.log(result.answer, result.trace.length);
```

### Public API

- `runAgent(options): Promise<{ answer, trace }>` runs the loop. Options: `request`, `model`, `orders`, `confirm` (required); `now` (clock, default `Date.now`), `maxSteps` (default 6), `onStep` (called for each trace step).
- `createReplayModel(source?)` returns a `Model` that replays recorded responses from `src/recordings.ts`.
- `createOrderService(initial?, limit?)` returns the in-memory orders API. Reads return copies.
- `runEvals(cases?, makeModel?, threshold?)` runs the eval cases and returns a report with `total`, `passed`, `score`, `threshold`, `meetsThreshold` and per-case `results`. `formatReport(report)` returns a one-line summary.
- `greet(name)` returns `Hello, <name>!` for a trimmed non-empty name, otherwise `null`.

### Errors

Failures are `AgentToolsError` instances with a stable `code`. `runAgent` throws `empty_request`, `request_too_long`, `invalid_decision` and `max_steps`. The orders service throws `order_not_found`, `not_cancellable`, `not_refundable`, `too_many_orders` and `invalid_order`. Inside a run, tool failures (`invalid_arguments`, `unknown_tool` and the order errors) are reported to the model as error observations and do not abort the run. `runEvals` throws `invalid_threshold` and `too_many_cases`.

### Limits

- Requests: at most 500 characters, trimmed before use.
- Agent run: at most 6 model decisions.
- Orders: at most 100 orders per service.
- Evals: at most 100 cases per run.
- Error messages: at most 200 characters. Trace results: 300 characters. Final answers: 2000 characters.
- Demo mode matches only the recorded requests; any other request gets a fixed answer and calls no tool.

See [docs/SECURITY.md](docs/SECURITY.md) for the threat model.

## How to verify

```bash
npm install
npx playwright install chromium
npm test
npm run build
npm run check
```

- `npm test` runs the Vitest unit and component suites in `test/`, including the eval suite.
- `npm run build` produces the static production build.
- `npm run check` is the aggregate gate. The Lighthouse target is a performance and accessibility score of at least 90, checked with a local run.
- Everything runs offline. Model answers come from recorded fixtures; no Redis, Kafka or PostgreSQL service is used.

## Demo

The production build is a static page that runs entirely in the browser in keyless demo mode. It is intended for GitHub Pages.

## Project layout

| Path | Contents |
|---|---|
| `src/` | Agent loop, tools, mocked orders API, recordings, replay model, evals and the React page. |
| `test/` | Vitest suites. |
| `e2e/` | Playwright suites. |
| `docs/` | Architecture, security, testing and project documents. |

## Documentation

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/SECURITY.md](docs/SECURITY.md) and [docs/TESTING.md](docs/TESTING.md).

## Licence

MIT. See [LICENSE](LICENSE).
