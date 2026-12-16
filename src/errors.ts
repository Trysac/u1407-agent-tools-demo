/** Stable machine-readable codes carried by every error of this library. */
export type ErrorCode =
  | "empty_request"
  | "request_too_long"
  | "invalid_arguments"
  | "unknown_tool"
  | "invalid_decision"
  | "max_steps"
  | "order_not_found"
  | "not_cancellable"
  | "not_refundable"
  | "too_many_orders"
  | "invalid_order"
  | "invalid_threshold"
  | "too_many_cases";

const maxMessageLength = 200;

/** Shortens text to at most `max` characters, ending with an ellipsis when it was cut. */
export function clip(text: string, max: number): string {
  if (text.length <= max) {
    return text;
  }
  return `${text.slice(0, Math.max(0, max - 1))}…`;
}

/** Base error of the library. `code` is stable; messages never exceed 200 characters. */
export class AgentToolsError extends Error {
  readonly code: ErrorCode;

  constructor(code: ErrorCode, message: string) {
    super(clip(message, maxMessageLength));
    this.name = "AgentToolsError";
    this.code = code;
  }
}
