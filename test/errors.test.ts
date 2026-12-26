import { describe, expect, it } from "vitest";
import { AgentToolsError, clip } from "../src/errors";

describe("clip", () => {
  it("keeps text that fits", () => {
    expect(clip("abc", 5)).toBe("abc");
    expect(clip("abcde", 5)).toBe("abcde");
  });

  it("cuts longer text and marks the cut", () => {
    expect(clip("abcdef", 4)).toBe("abc…");
  });
});

describe("AgentToolsError", () => {
  it("carries a stable code and name", () => {
    const error = new AgentToolsError("max_steps", "too many");
    expect(error).toBeInstanceOf(Error);
    expect(error.code).toBe("max_steps");
    expect(error.name).toBe("AgentToolsError");
    expect(error.message).toBe("too many");
  });

  it("never carries more than 200 characters of message", () => {
    const error = new AgentToolsError("invalid_arguments", "x".repeat(500));
    expect(error.message.length).toBe(200);
  });
});
