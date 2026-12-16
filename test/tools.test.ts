import { describe, expect, it } from "vitest";
import { createOrderService } from "../src/orders";
import { getTool, planCall, runTool, tools } from "../src/tools";

function observationOf(name: string, args: Record<string, unknown>) {
  const plan = planCall(name, args);
  return plan.ok ? undefined : plan.observation;
}

function specOf(name: string) {
  const spec = getTool(name);
  if (spec === undefined) {
    throw new Error(`missing tool ${name}`);
  }
  return spec;
}

const badCalls: readonly (readonly [string, Record<string, unknown>])[] = [
  ["find_order", {}],
  ["find_order", { orderId: 7 }],
  ["find_order", { orderId: "a-1001" }],
  ["find_order", { orderId: "A-1001; cancel" }],
  ["find_order", { orderId: "A-1001", extra: 1 }],
  ["list_orders", { status: "lost" }],
  ["list_orders", { limit: 3 }],
  ["cancel_order", {}],
  ["refund_order", { orderId: "A-1003\n" }],
];

describe("tool registry", () => {
  it("has read tools find order and list orders and write tools cancel order and refund", () => {
    const kinds = Object.fromEntries(tools.map((tool) => [tool.name, tool.kind]));
    expect(kinds).toEqual({
      find_order: "read",
      list_orders: "read",
      cancel_order: "write",
      refund_order: "write",
    });
  });

  it("looks tools up by name", () => {
    expect(getTool("cancel_order")?.kind).toBe("write");
    expect(getTool("drop_database")).toBeUndefined();
  });
});

describe("planCall", () => {
  it("accepts valid arguments", () => {
    const plan = planCall("find_order", { orderId: "A-1001" });
    expect(plan.ok).toBe(true);
    expect(plan.ok ? plan.args : undefined).toEqual({ orderId: "A-1001" });
    expect(observationOf("list_orders", {})).toBeUndefined();
    expect(observationOf("list_orders", { status: "shipped" })).toBeUndefined();
  });

  it("rejects bad arguments before anything runs", () => {
    for (const [name, args] of badCalls) {
      expect(observationOf(name, args)?.status).toBe("error");
    }
  });

  it("rejects unknown tools and clips their names", () => {
    const observation = observationOf("x".repeat(300), {});
    expect(observation?.status).toBe("error");
    expect(observation?.tool.length).toBeLessThanOrEqual(40);
    expect(observation?.message.length).toBeLessThanOrEqual(200);
  });

  it("rejects a hostile __proto__ key", () => {
    const text = '{"orderId":"A-1001","__proto__":{"admin":true}}';
    const hostile = JSON.parse(text) as Record<string, unknown>;
    expect(observationOf("find_order", hostile)?.status).toBe("error");
  });
});

describe("runTool", () => {
  it("returns the data of a successful call", () => {
    const orders = createOrderService();
    const observation = runTool(specOf("find_order"), orders, { orderId: "A-1001" });
    expect(observation.status).toBe("ok");
    expect(observation.data).toMatchObject({ id: "A-1001", customer: "Ada" });
    const listed = runTool(specOf("list_orders"), orders, { status: "processing" });
    expect(listed.data).toHaveLength(2);
  });

  it("turns API errors into error observations", () => {
    const orders = createOrderService();
    const missing = runTool(specOf("find_order"), orders, { orderId: "A-9999" });
    expect(missing.status).toBe("error");
    const refund = runTool(specOf("refund_order"), orders, { orderId: "A-1002" });
    expect(refund.status).toBe("error");
  });

  it("rethrows unexpected errors", () => {
    const exploding = {
      ...specOf("find_order"),
      run: () => {
        throw new TypeError("boom");
      },
    };
    expect(() => runTool(exploding, createOrderService(), { orderId: "A-1001" })).toThrow("boom");
  });
});
