import type { Recording } from "./types";

/**
 * Recorded model responses for the keyless demo. Each entry is the script a model produced for one
 * request: tool calls first, then the final answer. `deniedFinal` is the answer recorded for the case
 * where the user declined the write action.
 */
export const recordings: readonly Recording[] = [
  {
    request: "Where is order A-1001?",
    steps: [
      { type: "tool_call", tool: "find_order", args: { orderId: "A-1001" } },
      { type: "final", text: "Order A-1001 for Ada has shipped. Total: $49.99." },
    ],
    deniedFinal: "Okay, I did not change anything.",
  },
  {
    request: "List all my orders",
    steps: [
      { type: "tool_call", tool: "list_orders", args: {} },
      {
        type: "final",
        text: "You have 5 orders: A-1001 shipped, A-1002 processing, A-1003 delivered, A-1004 processing, A-1005 cancelled.",
      },
    ],
    deniedFinal: "Okay, I did not change anything.",
  },
  {
    request: "List processing orders",
    steps: [
      { type: "tool_call", tool: "list_orders", args: { status: "processing" } },
      { type: "final", text: "Two orders are processing: A-1002 and A-1004." },
    ],
    deniedFinal: "Okay, I did not change anything.",
  },
  {
    request: "Cancel order A-1002",
    steps: [
      { type: "tool_call", tool: "find_order", args: { orderId: "A-1002" } },
      { type: "tool_call", tool: "cancel_order", args: { orderId: "A-1002" } },
      { type: "final", text: "Order A-1002 is now cancelled." },
    ],
    deniedFinal: "Understood, I did not cancel order A-1002.",
  },
  {
    request: "Refund order A-1003",
    steps: [
      { type: "tool_call", tool: "find_order", args: { orderId: "A-1003" } },
      { type: "tool_call", tool: "refund_order", args: { orderId: "A-1003" } },
      { type: "final", text: "Order A-1003 has been refunded: $25.00." },
    ],
    deniedFinal: "Understood, I did not refund order A-1003.",
  },
  {
    request: "Cancel order A-1001",
    steps: [
      { type: "tool_call", tool: "find_order", args: { orderId: "A-1001" } },
      { type: "final", text: "Order A-1001 already shipped, so it cannot be cancelled." },
    ],
    deniedFinal: "Okay, I did not change anything.",
  },
  {
    request: "Where is order A-9999?",
    steps: [
      { type: "tool_call", tool: "find_order", args: { orderId: "A-9999" } },
      { type: "final", text: "I looked for order A-9999 and found nothing." },
    ],
    deniedFinal: "Okay, I did not change anything.",
  },
];
