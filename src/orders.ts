import { AgentToolsError } from "./errors";
import type { Order, OrderService, OrderStatus } from "./types";

const statuses: readonly OrderStatus[] = ["processing", "shipped", "delivered", "cancelled"];
const orderIdPattern = /^A-\d{4}$/;

/** Largest number of orders a service accepts. */
export const maxOrders = 100;

/** True for ids shaped like A-1001. */
export function isOrderId(value: unknown): value is string {
  return typeof value === "string" && orderIdPattern.test(value);
}

/** Returns the status named by `value`, or undefined when it is not a known status. */
export function parseOrderStatus(value: unknown): OrderStatus | undefined {
  return statuses.find((status) => status === value);
}

function seed(id: string, customer: string, status: OrderStatus, cents: number): Order {
  return { id, customer, status, totalCents: cents, refundedCents: 0 };
}

/** The demo data set. */
export const seedOrders: readonly Order[] = [
  seed("A-1001", "Ada", "shipped", 4999),
  seed("A-1002", "Grace", "processing", 12900),
  seed("A-1003", "Linus", "delivered", 2500),
  seed("A-1004", "Margaret", "processing", 7800),
  seed("A-1005", "Alan", "cancelled", 3300),
];

/**
 * Creates the mocked orders API over an in-memory store. Only processing orders can be cancelled and
 * only delivered, not yet refunded orders can be refunded. Every call returns copies.
 */
export function createOrderService(initial = seedOrders, limit = maxOrders): OrderService {
  if (initial.length > limit) {
    throw new AgentToolsError("too_many_orders", `At most ${limit} orders are supported.`);
  }
  const store = new Map<string, Order>();
  for (const entry of initial) {
    if (!isOrderId(entry.id)) {
      throw new AgentToolsError("invalid_order", "Order ids look like A-1001.");
    }
    store.set(entry.id, { ...entry });
  }

  function get(id: string): Order {
    const found = store.get(id);
    if (found === undefined) {
      throw new AgentToolsError("order_not_found", `Order ${id} was not found.`);
    }
    return found;
  }

  const copies = (): Order[] => [...store.values()].map((entry) => ({ ...entry }));

  return {
    findOrder: (id) => ({ ...get(id) }),
    listOrders: (status) => {
      const all = copies();
      return status === undefined ? all : all.filter((entry) => entry.status === status);
    },
    cancelOrder: (id) => {
      const current = get(id);
      if (current.status !== "processing") {
        const message = `Order ${id} is ${current.status} and cannot be cancelled.`;
        throw new AgentToolsError("not_cancellable", message);
      }
      const updated: Order = { ...current, status: "cancelled" };
      store.set(id, updated);
      return { ...updated };
    },
    refundOrder: (id) => {
      const current = get(id);
      if (current.status !== "delivered" || current.refundedCents > 0) {
        throw new AgentToolsError("not_refundable", `Order ${id} cannot be refunded.`);
      }
      const updated: Order = { ...current, refundedCents: current.totalCents };
      store.set(id, updated);
      return { ...updated };
    },
    snapshot: copies,
  };
}
