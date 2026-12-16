/** Whether a tool only reads data or changes it. */
export type ToolKind = "read" | "write";

/** Arguments proposed by the model for a tool call. */
export type ToolArgs = Readonly<Record<string, unknown>>;

/** Lifecycle of an order in the demo orders API. */
export type OrderStatus = "processing" | "shipped" | "delivered" | "cancelled";

/** One order of the demo orders API. Amounts are integer cents. */
export interface Order {
  readonly id: string;
  readonly customer: string;
  readonly status: OrderStatus;
  readonly totalCents: number;
  readonly refundedCents: number;
}

/** The mocked orders API that the agent tools call. */
export interface OrderService {
  findOrder(id: string): Order;
  listOrders(status?: OrderStatus): readonly Order[];
  cancelOrder(id: string): Order;
  refundOrder(id: string): Order;
  snapshot(): readonly Order[];
}

/** What a tool call returned to the model. */
export interface Observation {
  readonly tool: string;
  readonly status: "ok" | "error" | "denied";
  readonly data: unknown;
  readonly message: string;
}

/** The model asks for a tool to be called. */
export interface ToolCall {
  readonly type: "tool_call";
  readonly tool: string;
  readonly args: ToolArgs;
}

/** The model gives its final answer. */
export interface FinalAnswer {
  readonly type: "final";
  readonly text: string;
}

/** One decision of the model. */
export type ModelDecision = ToolCall | FinalAnswer;

/** What the model sees when it decides: the request and the tool results so far. */
export interface ModelContext {
  readonly request: string;
  readonly history: readonly Observation[];
}

/** A model. The demo uses a replay model; a live model would implement the same interface. */
export interface Model {
  decide(context: ModelContext): ModelDecision | Promise<ModelDecision>;
}

/** Whether a step needed the user's confirmation, and what the user answered. */
export type Approval = "not_required" | "approved" | "denied";

/** One row of the trace panel. */
export interface TraceStep {
  readonly index: number;
  readonly decision: "tool_call" | "final";
  readonly tool: string;
  readonly kind: ToolKind | "none";
  readonly args: ToolArgs;
  readonly approval: Approval;
  readonly status: "ok" | "error" | "denied" | "final";
  readonly result: string;
  readonly durationMs: number;
}

/** What the user is asked to confirm. */
export interface ConfirmRequest {
  readonly tool: string;
  readonly args: ToolArgs;
  readonly summary: string;
}

/** Asks the user; resolves true only when the user explicitly approves. */
export type ConfirmFn = (request: ConfirmRequest) => Promise<boolean>;

/** A recorded model response script for one request. */
export interface Recording {
  readonly request: string;
  readonly steps: readonly ModelDecision[];
  readonly deniedFinal: string;
}

/** One case of the eval suite. */
export interface EvalCase {
  readonly id: string;
  readonly request: string;
  readonly approve: boolean;
  readonly expectedTools: readonly string[];
  readonly expectConfirmation: boolean;
  readonly expectStateChange: boolean;
}

/** Outcome of one eval case. */
export interface EvalCaseResult {
  readonly id: string;
  readonly passed: boolean;
  readonly failures: readonly string[];
}

/** Outcome of the whole eval suite. */
export interface EvalReport {
  readonly total: number;
  readonly passed: number;
  readonly score: number;
  readonly threshold: number;
  readonly meetsThreshold: boolean;
  readonly results: readonly EvalCaseResult[];
}
