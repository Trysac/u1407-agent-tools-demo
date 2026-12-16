# Testing

All tests are deterministic and run offline: the model is a replay of recorded responses, the orders API is an in-memory mock and clocks are injected where timing is checked. No test needs Redis, Kafka, PostgreSQL, a network or an API key.

## Tiers

| Tier | Where | What |
|---|---|---|
| Unit | `test/agent.test.ts` | Agent loop: read and write tools, the confirmation gate, fail-closed confirmation, invalid decisions, step limit, request length, injected clock and output clipping. |
| Unit | `test/model.test.ts` | Request normalization and the replay model (recorded steps, denial answer, error quote, unknown requests). |
| Unit | `test/errors.test.ts` | `clip` and `AgentToolsError` (code, name, 200-character message limit). |
| Unit | `test/evals.test.ts` | Eval suite over the recordings, threshold validation, the case limit, and bad models that must fail. |
| Unit | `test/greet.test.ts` | `greet` (trimmed name, empty name). |
| Component | `test/App.test.tsx` | The page in jsdom: title and notice, find flow, confirm and deny flows with focus and disabled controls, refund and reset, typed requests and validation messages, eval report, release of a pending confirmation on unmount. |
| Helpers | `test/helpers.ts` | `codeOf` and `asyncCodeOf` return the `AgentToolsError` code thrown by an action. |

The template lists end-to-end and accessibility suites under `e2e/`. They were not part of the reviewed source tree, so this document does not describe their contents.

## Evals

`src/evals.ts` holds 10 fixed requests. Each case states the tools the agent must choose, whether the user must be asked, whether the user approves, and whether the orders may change. The suite passes at a score of 0.9 or higher. Tests also feed the suite deliberately bad models (wrong tool, reckless cancel, invalid decision, unexpected exception) to show that it reports failures.

## Commands

`npm test` runs the Vitest suites. `npm run build` produces the production build. `npm run check` runs the aggregate gate.
