import { describe, expect, it } from "vitest";
import { createReplayModel, noRecordingText, normalizeRequest } from "../src/model";
import { recordings } from "../src/recordings";
import { getTool } from "../src/tools";
import type { Observation } from "../src/types";

function observed(status: Observation["status"], message = ""): Observation {
  return { tool: "x", status, data: null, message };
}

describe("normalizeRequest", () => {
  it("lower-cases, trims and collapses whitespace", () => {
    expect(normalizeRequest("  Cancel   ORDER  a-1002 ")).toBe("cancel order a-1002");
  });
});

describe("replay model", () => {
  const model = createReplayModel();

  it("replays the first recorded step for a known request", () => {
    const decision = model.decide({ request: "where is ORDER a-1001?", history: [] });
    expect(decision).toEqual({
      type: "tool_call",
      tool: "find_order",
      args: { orderId: "A-1001" },
    });
  });

  it("follows the recording as results come in", () => {
    const decision = model.decide({
      request: "Cancel order A-1002",
      history: [observed("ok"), observed("ok")],
    });
    expect(decision).toEqual({ type: "final", text: "Order A-1002 is now cancelled." });
  });

  it("answers unknown requests without calling tools", () => {
    const decision = model.decide({ request: "Tell me a joke", history: [] });
    expect(decision).toEqual({ type: "final", text: noRecordingText });
  });

  it("uses the recorded answer when the user declined", () => {
    const decision = model.decide({
      request: "Cancel order A-1002",
      history: [observed("ok"), observed("denied")],
    });
    expect(decision).toEqual({
      type: "final",
      text: "Understood, I did not cancel order A-1002.",
    });
  });

  it("quotes the error message when a tool failed", () => {
    const decision = model.decide({
      request: "Where is order A-9999?",
      history: [observed("error", "nope")],
    });
    expect(decision).toEqual({ type: "final", text: "I could not complete that: nope" });
  });

  it("stops cleanly when the recording runs out", () => {
    const history = [observed("ok"), observed("ok"), observed("ok"), observed("ok")];
    const decision = model.decide({ request: "Where is order A-1001?", history });
    expect(decision).toEqual({
      type: "final",
      text: "That is everything I have recorded for this request.",
    });
  });
});

describe("recordings", () => {
  it("are consistent with the tool registry", () => {
    const seen = new Set<string>();
    for (const recording of recordings) {
      const key = normalizeRequest(recording.request);
      expect(seen.has(key)).toBe(false);
      seen.add(key);
      expect(recording.steps.at(-1)?.type).toBe("final");
      for (const step of recording.steps) {
        if (step.type === "tool_call") {
          expect(getTool(step.tool)).toBeDefined();
        }
      }
    }
  });
});
