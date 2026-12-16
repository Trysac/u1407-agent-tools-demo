import { describe, expect, it } from "vitest";
import { defaultThreshold, evalCases, formatReport, runEvals } from "../src/evals";
import { createReplayModel } from "../src/model";
import type { Model, ModelDecision } from "../src/types";
import { asyncCodeOf } from "./helpers";

describe("eval suite over the recorded fixtures", () => {
  it("passes above the threshold", async () => {
    const report = await runEvals();
    expect(report.total).toBe(10);
    expect(report.passed).toBe(10);
    expect(report.score).toBe(1);
    expect(report.threshold).toBe(defaultThreshold);
    expect(report.meetsThreshold).toBe(true);
    expect(report.results.every((result) => result.passed)).toBe(true);
    expect(formatReport(report)).toBe("Evals 10/10 (100%), need 90%: PASS");
  });

  it("accepts a stricter threshold", async () => {
    const report = await runEvals(evalCases, createReplayModel, 1);
    expect(report.threshold).toBe(1);
    expect(report.meetsThreshold).toBe(true);
  });

  it("covers confirmations, denials and requests that need none", () => {
    const ids = new Set(evalCases.map((item) => item.id));
    expect(ids.size).toBe(evalCases.length);
    expect(evalCases.some((item) => item.expectConfirmation && !item.approve)).toBe(true);
    expect(evalCases.some((item) => item.expectConfirmation && item.approve)).toBe(true);
    expect(evalCases.some((item) => !item.expectConfirmation)).toBe(true);
    for (const item of evalCases) {
      expect(item.expectStateChange && !item.approve).toBe(false);
    }
  });
});

describe("eval suite catches a bad model", () => {
  it("fails when the model picks the wrong tool", async () => {
    const wrongTool = (): Model => ({
      decide: (context) => {
        if (context.history.length === 0) {
          return { type: "tool_call", tool: "list_orders", args: {} };
        }
        return { type: "final", text: "done" };
      },
    });
    const report = await runEvals(evalCases, wrongTool);
    expect(report.meetsThreshold).toBe(false);
    expect(report.passed).toBe(2);
    const failed = report.results.find((result) => result.id === "find-shipped");
    expect(failed?.failures).toContain("tools were [list_orders]");
    expect(formatReport(report)).toContain("FAIL");
  });

  it("fails a model that keeps proposing cancel order", async () => {
    const reckless = (): Model => ({
      decide: () => ({ type: "tool_call", tool: "cancel_order", args: { orderId: "A-1002" } }),
    });
    const report = await runEvals(evalCases, reckless);
    expect(report.score).toBe(0);
    expect(report.results[0]?.failures).toEqual(["run failed with max_steps"]);
  });

  it("records an invalid decision as a failure", async () => {
    const invalid = (): Model => ({
      decide: () => ({ type: "nope" }) as unknown as ModelDecision,
    });
    const report = await runEvals(evalCases, invalid);
    expect(report.results[0]?.failures).toEqual(["run failed with invalid_decision"]);
  });

  it("rethrows unexpected errors", async () => {
    const boom = (): Model => ({
      decide: () => {
        throw new TypeError("boom");
      },
    });
    await expect(runEvals(evalCases, boom)).rejects.toThrow("boom");
  });
});

describe("runEvals validation", () => {
  it("rejects thresholds outside 0 and 1", async () => {
    for (const threshold of [-0.1, 1.1, Number.NaN]) {
      const code = await asyncCodeOf(() => runEvals(evalCases, createReplayModel, threshold));
      expect(code).toBe("invalid_threshold");
    }
  });

  it("scores an empty set as not meeting the threshold", async () => {
    const report = await runEvals([]);
    expect(report.total).toBe(0);
    expect(report.score).toBe(0);
    expect(report.meetsThreshold).toBe(false);
  });

  it("limits the number of cases", async () => {
    const first = evalCases[0];
    if (first === undefined) {
      throw new Error("no eval cases");
    }
    const many = Array.from({ length: 101 }, () => first);
    expect(await asyncCodeOf(() => runEvals(many))).toBe("too_many_cases");
  });
});
