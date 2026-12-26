import { AgentToolsError, clip } from "./errors";
import { planCall, runTool } from "./tools";
import type {
  Approval,
  ConfirmFn,
  ConfirmRequest,
  Model,
  ModelDecision,
  Observation,
  OrderService,
  ToolCall,
  ToolKind,
  TraceStep,
} from "./types";

/** Longest request, in characters, that the agent accepts. */
export const maxRequestLength = 500;

/** Model decisions one run may take before it is stopped. */
export const defaultMaxSteps = 6;

const maxResultLength = 300;
const maxAnswerLength = 2000;

type Clock = () => number;

/** Inputs of one agent run. */
export interface RunOptions {
  readonly request: string;
  readonly model: Model;
  readonly orders: OrderService;
  readonly confirm: ConfirmFn;
  readonly now?: () => number;
  readonly maxSteps?: number;
  readonly onStep?: (step: TraceStep) => void;
}

/** The final answer and the full trace of a run. */
export interface RunResult {
  readonly answer: string;
  readonly trace: readonly TraceStep[];
}

interface Invocation {
  readonly observation: Observation;
  readonly kind: ToolKind | "none";
  readonly approval: Approval;
  readonly toolMs: number;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Model output is untrusted: it is checked at runtime before anything acts on it. */
function checkDecision(raw: unknown): ModelDecision {
  if (isPlainObject(raw)) {
    if (raw.type === "final" && typeof raw.text === "string") {
      return { type: "final", text: raw.text };
    }
    if (raw.type === "tool_call" && typeof raw.tool === "string" && isPlainObject(raw.args)) {
      return { type: "tool_call", tool: raw.tool, args: raw.args };
    }
  }
  throw new AgentToolsError("invalid_decision", "The model returned an invalid decision.");
}

/** Fails closed: anything but an explicit true, including a thrown error, is a denial. */
async function askUser(confirm: ConfirmFn, request: ConfirmRequest): Promise<boolean> {
  try {
    return (await confirm(request)) === true;
  } catch {
    return false;
  }
}

function summarize(observation: Observation): string {
  if (observation.status !== "ok") {
    return clip(observation.message, maxResultLength);
  }
  return clip(JSON.stringify(observation.data), maxResultLength);
}

/** Validates a call, asks the user first when it writes, and only then runs the tool. */
async function invoke(call: ToolCall, options: RunOptions, now: Clock): Promise<Invocation> {
  const plan = planCall(call.tool, call.args);
  if (!plan.ok) {
    return {
      observation: plan.observation,
      kind: "none",
      approval: "not_required",
      toolMs: 0,
    };
  }
  const { spec, args } = plan;
  let approval: Approval = "not_required";
  if (spec.kind === "write") {
    const summary = clip(`${spec.description} ${JSON.stringify(args)}`, 200);
    const approved = await askUser(options.confirm, { tool: spec.name, args, summary });
    approval = approved ? "approved" : "denied";
    if (!approved) {
      const message = "The user declined the action.";
      const declined: Observation = { tool: spec.name, status: "denied", data: null, message };
      return { observation: declined, kind: spec.kind, approval, toolMs: 0 };
    }
  }
  const started = now();
  const observation = runTool(spec, options.orders, args);
  return { observation, kind: spec.kind, approval, toolMs: now() - started };
}

/**
 * Runs the agent loop: the model decides, tools run, and every step is traced. Tools that change data
 * never run without an explicit approval from `confirm`. Throws AgentToolsError for an empty or
 * oversized request, an invalid model decision, or a run that exceeds `maxSteps`.
 */
export async function runAgent(options: RunOptions): Promise<RunResult> {
  if (options.request.length > maxRequestLength) {
    const message = `Requests are limited to ${maxRequestLength} characters.`;
    throw new AgentToolsError("request_too_long", message);
  }
  const request = options.request.trim();
  if (request.length === 0) {
    throw new AgentToolsError("empty_request", "The request is empty.");
  }
  const now = options.now ?? (() => Date.now());
  const maxSteps = options.maxSteps ?? defaultMaxSteps;
  const history: Observation[] = [];
  const trace: TraceStep[] = [];
  const record = (step: TraceStep): void => {
    trace.push(step);
    options.onStep?.(step);
  };

  for (let index = 0; index < maxSteps; index += 1) {
    const started = now();
    const raw = await options.model.decide({ request, history: [...history] });
    const decision = checkDecision(raw);
    const modelMs = now() - started;
    if (decision.type === "final") {
      const answer = clip(decision.text, maxAnswerLength);
      record({
        index,
        decision: "final",
        tool: "",
        kind: "none",
        args: {},
        approval: "not_required",
        status: "final",
        result: clip(answer, maxResultLength),
        durationMs: modelMs,
      });
      return { answer, trace };
    }
    const invocation = await invoke(decision, options, now);
    const { observation } = invocation;
    history.push(observation);
    record({
      index,
      decision: "tool_call",
      tool: observation.tool,
      kind: invocation.kind,
      args: decision.args,
      approval: invocation.approval,
      status: observation.status,
      result: summarize(observation),
      durationMs: modelMs + invocation.toolMs,
    });
  }
  throw new AgentToolsError("max_steps", `The agent did not finish within ${maxSteps} steps.`);
}
