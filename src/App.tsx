import { type FormEvent, useEffect, useId, useRef, useState } from "react";
import { maxRequestLength, runAgent } from "./agent";
import { AgentToolsError, clip } from "./errors";
import { formatReport, runEvals } from "./evals";
import { createReplayModel } from "./model";
import { createOrderService } from "./orders";
import { recordings } from "./recordings";
import type { ConfirmRequest, EvalCaseResult, EvalReport, Order, TraceStep } from "./types";

const description =
  "Web assistant with a tool-using agent over a demo orders API, human confirmation before actions, traces and evals";
const model = createReplayModel();
const suggestions = recordings.map((recording) => recording.request);

interface Pending {
  readonly summary: string;
  readonly resolve: (approved: boolean) => void;
}

function money(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

function outcome(result: EvalCaseResult): string {
  if (result.passed) {
    return `${result.id}: pass`;
  }
  return `${result.id}: fail (${result.failures.join("; ")})`;
}

function OrdersTable({ orders }: { readonly orders: readonly Order[] }) {
  return (
    <table>
      <caption>Orders</caption>
      <thead>
        <tr>
          <th scope="col">Order</th>
          <th scope="col">Customer</th>
          <th scope="col">Status</th>
          <th scope="col">Total</th>
          <th scope="col">Refunded</th>
        </tr>
      </thead>
      <tbody>
        {orders.map((order) => (
          <tr key={order.id}>
            <td>{order.id}</td>
            <td>{order.customer}</td>
            <td>{order.status}</td>
            <td>{money(order.totalCents)}</td>
            <td>{money(order.refundedCents)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function TraceTable({ trace }: { readonly trace: readonly TraceStep[] }) {
  if (trace.length === 0) {
    return <p>No steps yet. Ask the assistant something.</p>;
  }
  return (
    <table>
      <caption>Agent trace</caption>
      <thead>
        <tr>
          <th scope="col">Step</th>
          <th scope="col">Model decision</th>
          <th scope="col">Tool</th>
          <th scope="col">Arguments</th>
          <th scope="col">Confirmation</th>
          <th scope="col">Status</th>
          <th scope="col">Result</th>
          <th scope="col">Duration</th>
        </tr>
      </thead>
      <tbody>
        {trace.map((step) => {
          const isFinal = step.decision === "final";
          return (
            <tr key={step.index}>
              <td>{step.index + 1}</td>
              <td>{isFinal ? "Final answer" : "Tool call"}</td>
              <td>{isFinal ? "-" : step.tool}</td>
              <td>{isFinal ? "-" : clip(JSON.stringify(step.args), 120)}</td>
              <td>{step.approval}</td>
              <td>{step.status}</td>
              <td>{step.result}</td>
              <td>{step.durationMs.toFixed(1)} ms</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

/**
 * The assistant page. The model is a replay of recorded responses, so no API key is needed. Write
 * tools wait for the Confirm action button; Deny action (focused first) and unmounting both decline.
 */
export function App() {
  const inputId = useId();
  const confirmId = useId();
  const summaryId = `${confirmId}-summary`;
  const denyRef = useRef<HTMLButtonElement>(null);
  const pendingRef = useRef<Pending | null>(null);
  const [service, setService] = useState(() => createOrderService());
  const [orders, setOrders] = useState<readonly Order[]>(() => service.snapshot());
  const [request, setRequest] = useState("");
  const [trace, setTrace] = useState<readonly TraceStep[]>([]);
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState<Pending | null>(null);
  const [report, setReport] = useState<EvalReport | null>(null);

  useEffect(() => {
    pendingRef.current = pending;
    if (pending !== null) {
      denyRef.current?.focus();
    }
  }, [pending]);

  useEffect(() => {
    return () => pendingRef.current?.resolve(false);
  }, []);

  function requestConfirmation(confirmRequest: ConfirmRequest): Promise<boolean> {
    return new Promise((resolve) => {
      setPending({ summary: confirmRequest.summary, resolve });
    });
  }

  async function ask(text: string) {
    if (busy) {
      return;
    }
    setBusy(true);
    setTrace([]);
    setAnswer("");
    try {
      const result = await runAgent({
        request: text,
        model,
        orders: service,
        now: () => performance.now(),
        confirm: requestConfirmation,
        onStep: (step) => setTrace((previous) => [...previous, step]),
      });
      setAnswer(result.answer);
    } catch (error) {
      const known = error instanceof AgentToolsError;
      setAnswer(known ? error.message : "Something went wrong. Please try again.");
    } finally {
      setOrders(service.snapshot());
      setBusy(false);
    }
  }

  async function runEvaluation() {
    if (busy) {
      return;
    }
    setBusy(true);
    try {
      setReport(await runEvals());
    } finally {
      setBusy(false);
    }
  }

  function decide(approved: boolean) {
    pending?.resolve(approved);
    setPending(null);
  }

  function reset() {
    const fresh = createOrderService();
    setService(fresh);
    setOrders(fresh.snapshot());
    setTrace([]);
    setAnswer("");
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void ask(request);
  }

  let statusText = answer;
  if (pending !== null) {
    statusText = "Waiting for your confirmation.";
  } else if (busy) {
    statusText = "Working...";
  }

  return (
    <main>
      <h1>agent-tools-demo</h1>
      <p>{description}</p>
      <p className="notice">Demo mode: recorded model replies, no API key needed.</p>
      <form onSubmit={onSubmit} aria-label="Ask the assistant">
        <label htmlFor={inputId}>Your request</label>
        <input
          id={inputId}
          type="text"
          autoComplete="off"
          value={request}
          maxLength={maxRequestLength}
          disabled={busy}
          onChange={(event) => setRequest(event.target.value)}
        />
        <button type="submit" disabled={busy}>
          Ask
        </button>
      </form>
      <h2>Example requests</h2>
      <ul>
        {suggestions.map((text) => (
          <li key={text}>
            <button type="button" disabled={busy} onClick={() => void ask(text)}>
              {text}
            </button>
          </li>
        ))}
      </ul>
      {pending !== null && (
        <section role="alertdialog" aria-labelledby={confirmId} aria-describedby={summaryId}>
          <h2 id={confirmId}>Confirmation required</h2>
          <p id={summaryId}>{pending.summary}</p>
          <button type="button" ref={denyRef} onClick={() => decide(false)}>
            Deny action
          </button>
          <button type="button" onClick={() => decide(true)}>
            Confirm action
          </button>
        </section>
      )}
      <p role="status" aria-live="polite">
        {statusText}
      </p>
      <h2>Trace</h2>
      <TraceTable trace={trace} />
      <h2>Orders</h2>
      <OrdersTable orders={orders} />
      <button type="button" disabled={busy} onClick={reset}>
        Reset demo data
      </button>
      <h2>Evals</h2>
      <button type="button" disabled={busy} onClick={() => void runEvaluation()}>
        Run evals
      </button>
      {report !== null && (
        <div aria-live="polite">
          <p>{formatReport(report)}</p>
          <ul>
            {report.results.map((result) => (
              <li key={result.id}>{outcome(result)}</li>
            ))}
          </ul>
        </div>
      )}
    </main>
  );
}
