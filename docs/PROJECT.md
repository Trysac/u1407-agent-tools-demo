# Project record: agent-tools-demo

## Objective

A public, open-source, keyless web demo of a tool-using agent over a mocked orders API. The agent answers questions about orders with read tools, asks the user to confirm before any write action, shows a trace of every step and ships an eval suite for tool choice and confirmation behaviour. The audience is developers who want to see safeguards and visibility in an agent loop.

## Scope

In scope:

- Read tools `find_order` and `list_orders` and write tools `cancel_order` and `refund_order` over an in-memory orders API.
- A confirmation dialog that gates every write tool.
- A trace panel with decision, tool, arguments, confirmation, status, result and duration for each step.
- Keyless replay of recorded model responses.
- An eval suite of 10 fixed cases with a threshold of 0.9.
- A static build of the page for GitHub Pages.

Out of scope:

- A live model integration. The `Model` interface is the extension point; only the replay model is shipped.
- Authentication, authorization and persistence. The orders API is a mock held in memory.
- Real payments, shipping or customer data.
- Server-side components of any kind.

## Timeline

| Date | Milestone |
|---|---|
| 2026 | Repository created from the factory web-app template. |

## Effort metrics

Measured values only. Leave "pending measurement" until a real figure is recorded; never estimate here.

| Metric | Value | Source |
|---|---|---|
| Tokens (input / output) | 264290 / 119608 | factory ledger |
| Hours (human) | pending measurement | time log |
| Cost (USD) | 0.7255 | factory ledger |

## Factory run u1407 (measured from API usage)

| Date (UTC) | Phase | Model | Batch | Input | Output | Cache write | Cache read | Cost (USD) |
|---|---|---|---|---|---|---|---|---|
| 2026-12-16 | generation | claude-sonnet-5-5 | yes | 918 | 107041 | 6888 | 0 | 0.5499 |
| 2026-12-16 | fix-1 | claude-sonnet-5-5 | yes | 14 | 585 | 26527 | 108895 | 0.0614 |
| 2026-12-16 | audit | claude-sonnet-5-5 | yes | 12 | 2031 | 46878 | 119813 | 0.1099 |
| 2026-12-16 | docs | claude-haiku-5-5 | yes | 34638 | 9951 | 0 | 0 | 0.0042 |

Total: $0.7255. Prices: Anthropic list prices. Providers serve the current version of each model id, so the date tells which version answered; versions, launch stages and price sources per line are in the factory's model register (docs/MODELS.md).

### Run summary

| Field | Value |
|---|---|
| Configuration | config-1 |
| Generation model | claude-sonnet-5-5 |
| Generation effort | high |
| Fix rounds | 1 |
| Elapsed (queue to ready) | 35.0 min |

| Round | Gate results |
|---|---|
| 0 | lint+format ok, types ok, tests failed |
| 1 | lint+format ok, types ok, tests ok, build ok, e2e ok, accessibility ok, lighthouse ok, docs ok, secrets ok, audit ok |
