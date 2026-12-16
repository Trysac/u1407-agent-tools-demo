import { AgentToolsError, clip } from "./errors";
import { isOrderId, parseOrderStatus } from "./orders";
import type { Observation, OrderService, ToolArgs, ToolKind } from "./types";

/** A tool the agent may call: argument validation plus the call into the orders API. */
export interface ToolSpec {
  readonly name: string;
  readonly kind: ToolKind;
  readonly description: string;
  readonly parse: (args: ToolArgs) => ToolArgs;
  readonly run: (orders: OrderService, args: ToolArgs) => unknown;
}

/** A tool call that passed validation. */
export interface PlannedCall {
  readonly ok: true;
  readonly spec: ToolSpec;
  readonly args: ToolArgs;
}

/** A tool call that was rejected before running; the observation tells the model why. */
export interface RejectedCall {
  readonly ok: false;
  readonly observation: Observation;
}

function invalid(message: string): AgentToolsError {
  return new AgentToolsError("invalid_arguments", message);
}

function rejectUnknownKeys(args: ToolArgs, allowed: readonly string[]): void {
  for (const key of Object.keys(args)) {
    if (!allowed.includes(key)) {
      throw invalid(`Unexpected argument "${clip(key, 40)}".`);
    }
  }
}

function parseOrderArgs(args: ToolArgs): ToolArgs {
  rejectUnknownKeys(args, ["orderId"]);
  const orderId = args.orderId;
  if (!isOrderId(orderId)) {
    throw invalid("orderId must look like A-1001.");
  }
  return { orderId };
}

function parseListArgs(args: ToolArgs): ToolArgs {
  rejectUnknownKeys(args, ["status"]);
  if (args.status === undefined) {
    return {};
  }
  const status = parseOrderStatus(args.status);
  if (status === undefined) {
    throw invalid("status must be processing, shipped, delivered or cancelled.");
  }
  return { status };
}

const orderIdOf = (args: ToolArgs): string => String(args.orderId);

/** The tool registry: two read tools and two write tools. */
export const tools: readonly ToolSpec[] = [
  {
    name: "find_order",
    kind: "read",
    description: "Find one order",
    parse: parseOrderArgs,
    run: (orders, args) => orders.findOrder(orderIdOf(args)),
  },
  {
    name: "list_orders",
    kind: "read",
    description: "List orders",
    parse: parseListArgs,
    run: (orders, args) => orders.listOrders(parseOrderStatus(args.status)),
  },
  {
    name: "cancel_order",
    kind: "write",
    description: "Cancel an order",
    parse: parseOrderArgs,
    run: (orders, args) => orders.cancelOrder(orderIdOf(args)),
  },
  {
    name: "refund_order",
    kind: "write",
    description: "Refund an order",
    parse: parseOrderArgs,
    run: (orders, args) => orders.refundOrder(orderIdOf(args)),
  },
];

/** Looks a tool up by name. */
export function getTool(name: string): ToolSpec | undefined {
  return tools.find((tool) => tool.name === name);
}

/** Wraps a typed error as the observation the model receives. */
export function errorObservation(tool: string, error: AgentToolsError): Observation {
  return { tool, status: "error", data: null, message: error.message };
}

/** Resolves a model's tool name and arguments; unknown tools and bad arguments are rejected. */
export function planCall(name: string, args: ToolArgs): PlannedCall | RejectedCall {
  const label = clip(name, 40);
  const spec = getTool(name);
  if (spec === undefined) {
    const error = new AgentToolsError("unknown_tool", `Unknown tool "${label}".`);
    return { ok: false, observation: errorObservation(label, error) };
  }
  try {
    return { ok: true, spec, args: spec.parse(args) };
  } catch (error) {
    if (error instanceof AgentToolsError) {
      return { ok: false, observation: errorObservation(label, error) };
    }
    throw error;
  }
}

/** Runs a validated tool. Typed API errors become error observations; anything else is rethrown. */
export function runTool(spec: ToolSpec, orders: OrderService, args: ToolArgs): Observation {
  try {
    return { tool: spec.name, status: "ok", data: spec.run(orders, args), message: "" };
  } catch (error) {
    if (error instanceof AgentToolsError) {
      return errorObservation(spec.name, error);
    }
    throw error;
  }
}
