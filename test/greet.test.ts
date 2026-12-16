import { describe, expect, it } from "vitest";
import { greet } from "../src/greet";

describe("greet", () => {
  it("greets a trimmed name", () => {
    expect(greet("  Ada ")).toBe("Hello, Ada!");
  });

  it("returns null for an empty name", () => {
    expect(greet("   ")).toBeNull();
  });
});
