# Enforce the confirmation gate in the agent runtime and replay recorded model responses

Status: accepted (generated, pending human review)

## Context

A tool-using agent must not change data without the user's consent, and the demo must work on a static page with no API key and tests that never call a live model. Placing the safeguard in the model prompt or the UI components would let a misbehaving model or a UI bug skip it.

## Decision

The agent loop in runAgent owns the gate. It validates every model decision and tool call, asks the injected confirm function before any write tool and runs the tool only when it resolves to exactly true; errors and other values decline. The model is an interface, and the shipped implementation replays recorded responses (src/recordings.ts) while tool results still come from the live mocked orders API. Evals run the same loop with recorded fixtures and score tool choice, confirmation behaviour and state changes against a threshold.

## Consequences

No model output can run a write tool without an approval, and the same guarantee is testable without a UI. The demo and all tests are deterministic and offline. Replay answers are static text, so they describe the seed data and degrade to a generic error message when the data changed. Adding a live model means implementing the Model interface; the gate, validation and trace stay unchanged.
