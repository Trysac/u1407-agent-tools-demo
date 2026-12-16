import { describe, expect, it } from "vitest";
import { createOrderService, isOrderId, parseOrderStatus, seedOrders } from "../src/orders";
import type { Order } from "../src/types";
import { codeOf } from "./helpers";

describe("order ids and statuses", () => {
  it("accepts only ids shaped like A-1001", () => {
    expect(isOrderId("A-1001")).toBe(true);
    expect(isOrderId("a-1001")).toBe(false);
    expect(isOrderId("A-10010")).toBe(false);
    expect(isOrderId("A-1001\n")).toBe(false);
    expect(isOrderId("A-1001; cancel")).toBe(false);
    expect(isOrderId(1001)).toBe(false);
  });

  it("parses known statuses only", () => {
    expect(parseOrderStatus("processing")).toBe("processing");
    expect(parseOrderStatus("lost")).toBeUndefined();
    expect(parseOrderStatus(undefined)).toBeUndefined();
  });
});

describe("order service", () => {
  it("finds an order and returns a copy", () => {
    const service = createOrderService();
    expect(service.findOrder("A-1001").customer).toBe("Ada");
    expect(service.findOrder("A-1001")).not.toBe(service.findOrder("A-1001"));
    expect(service.findOrder("A-1001")).toEqual(service.findOrder("A-1001"));
  });

  it("reports a missing order with a typed error", () => {
    const service = createOrderService();
    expect(codeOf(() => service.findOrder("A-9999"))).toBe("order_not_found");
  });

  it("lists every order or only those with a status", () => {
    const service = createOrderService();
    expect(service.listOrders()).toHaveLength(5);
    const processing = service.listOrders("processing").map((entry) => entry.id);
    expect(processing).toEqual(["A-1002", "A-1004"]);
  });

  it("cancels a processing order", () => {
    const service = createOrderService();
    expect(service.cancelOrder("A-1002").status).toBe("cancelled");
    expect(service.findOrder("A-1002").status).toBe("cancelled");
  });

  it("refuses to cancel an order that is not processing", () => {
    const service = createOrderService();
    expect(codeOf(() => service.cancelOrder("A-1001"))).toBe("not_cancellable");
    expect(codeOf(() => service.cancelOrder("A-9999"))).toBe("order_not_found");
    expect(service.findOrder("A-1001").status).toBe("shipped");
  });

  it("refunds a delivered order once", () => {
    const service = createOrderService();
    expect(service.refundOrder("A-1003").refundedCents).toBe(2500);
    expect(codeOf(() => service.refundOrder("A-1003"))).toBe("not_refundable");
    expect(codeOf(() => service.refundOrder("A-1002"))).toBe("not_refundable");
  });

  it("returns a snapshot that does not change the store", () => {
    const service = createOrderService();
    const snapshot = service.snapshot();
    service.cancelOrder("A-1002");
    expect(snapshot.find((entry) => entry.id === "A-1002")?.status).toBe("processing");
    expect(seedOrders.find((entry) => entry.id === "A-1002")?.status).toBe("processing");
  });

  it("enforces the order limit and id format", () => {
    expect(codeOf(() => createOrderService(seedOrders, 2))).toBe("too_many_orders");
    const bad: Order = {
      id: "bad",
      customer: "X",
      status: "shipped",
      totalCents: 1,
      refundedCents: 0,
    };
    expect(codeOf(() => createOrderService([bad]))).toBe("invalid_order");
  });
});
