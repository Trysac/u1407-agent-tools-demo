import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { App } from "../src/App";

afterEach(cleanup);

describe("App", () => {
  it("shows the heading and a labelled input", () => {
    render(<App />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("agent-tools-demo");
    expect(screen.getByLabelText("Your name")).toBeDefined();
  });

  it("greets the submitted name", () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText("Your name"), { target: { value: " Ada " } });
    fireEvent.click(screen.getByRole("button", { name: "Greet" }));
    expect(screen.getByRole("status").textContent).toBe("Hello, Ada!");
  });

  it("asks for a name when the input is empty", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "Greet" }));
    expect(screen.getByRole("status").textContent).toBe("Please enter a name.");
  });
});
