# Security

`agent-tools-demo` is a client-side demo with no backend, no secrets and no network calls. This page records the threat model of the agent loop, including what it does not defend against.

## Threat model

| Threat | Status | Mitigation or limit |
|---|---|---|
| The model proposes a write action the user never asked for, including through injected text in a request. | Defended | Write tools run only after an explicit approval in the UI. The gate is in `runAgent`, so the model cannot skip it. Injected text with no recording gets a fixed answer and no tool call. |
| The confirmation dialog fails or answers ambiguously. | Defended | Fail closed: only a literal `true` approves; a thrown error, a rejected promise or any other value declines. Unmounting the page declines a pending confirmation. |
| The model returns malformed decisions. | Defended | Decisions are checked at runtime and an invalid one stops the run with `invalid_decision`. |
| The model passes hostile or unexpected tool arguments. | Defended | Argument keys must match the tool's allowed keys exactly, so extra keys are rejected. Order ids must match `A-1234`. Status filters must be a known status. |
| An endless tool loop. | Defended | A run stops after 6 decisions with the `max_steps` error. |
| Oversized input. | Defended | Requests are limited to 500 characters. Error messages are clipped to 200 characters, trace results to 300 and answers to 2000. The order store holds at most 100 orders and an eval run at most 100 cases. |
| Markup injection through request text or model output. | Defended | All text is rendered as React text, which React escapes. |
| A user or script bypasses the dialog by calling the library directly. | Not defended | The gate applies to code that calls `runAgent` with a `confirm` function. The library does not authenticate callers; the caller supplies `confirm`. |
| Unauthorized changes to orders. | Not defended | The orders API is an in-memory mock with no authentication or authorization. A real deployment needs server-side authorization of every write. |
| Data loss on reload. | Not applicable | State is in memory only; the reset button restores the seed data. |

## Out of scope

The orders API is a mock held in memory. There is no authentication, authorization or persistence. The confirmation step is a user-intent control, not an access control.

Never commit secrets or `.env` files. Anything in the bundle is public.
