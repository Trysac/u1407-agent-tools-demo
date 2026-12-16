# Architecture

`agent-tools-demo` is a Vite + React single page that shows a tool-using agent over a mocked orders API. Everything runs in the browser; nothing calls a network service or a live model.

## Overview

The user asks a question. The agent loop asks the model what to do, validates the answer, runs read tools directly and asks the user before it runs any write tool. Every step is recorded in a trace.

| Module | Role |
|---|---|
| `src/types.ts` | Shared types (orders, model decisions, trace steps, eval reports). |
| `src/errors.ts` | `AgentToolsError` with a stable `code`, and `clip` (messages are cut at 200 characters). |
| `src/orders.ts` | The mocked orders API: in-memory store, copies on every read, at most 100 orders. |
| `src/tools.ts` | Tool registry: `find_order` and `list_orders` (read), `cancel_order` and `refund_order` (write), with strict argument validation. |
| `src/agent.ts` | The agent loop, the confirmation gate and the trace. |
| `src/recordings.ts` | Recorded model responses, one script per request. |
| `src/model.ts` | A replay model that serves the recordings (keyless demo mode). |
| `src/evals.ts` | The eval suite: fixed cases, scoring and a threshold. |
| `src/App.tsx` | The page: request form, confirmation dialog, trace panel, orders table, evals. |

## Agent loop

1. The request is checked: it must not be empty after trimming and must be at most 500 characters.
2. The model decides. The decision is untrusted and checked at runtime: it must be a final answer with a string `text`, or a tool call with a string `tool` and plain-object `args`.
3. A tool call is validated: the tool must be known, argument keys must be exactly those the tool allows, and ids must look like `A-1001`. An invalid call becomes an error observation and is not executed.
4. A write tool then waits for `confirm`. Only an explicit `true` approves. A denial, a thrown error or any other value declines, and the tool does not run.
5. The observation goes back to the model, and a trace step is recorded with decision, tool, arguments, confirmation, status, result and duration.
6. A run stops after 6 model decisions with the `max_steps` error.

## Demo mode

The replay model matches a normalized request (trimmed, whitespace collapsed, lower-cased) against `src/recordings.ts`. Tool results come from the live in-memory API, so a declined write gets the recorded declined answer, and a failed tool gets a generic answer that quotes the error message. Requests with no recording get a fixed answer and call no tool. Recorded answers are static text that describes the seed data; the reset button restores that data.

## Decisions

- The confirmation gate lives in the agent runtime (`runAgent`), not in the model or the UI components, so model output cannot skip it.
- Tool durations are measured after confirmation, so they exclude the time the user spends deciding. Model durations cover only the `decide` call.
- The model is an interface (`Model`). A live model could be added as another implementation without changing the loop; none is shipped.
