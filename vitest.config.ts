import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

// Unit and component tests run in jsdom; the browser suites in e2e/ belong to Playwright.
export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    include: ["test/**/*.test.{ts,tsx}"],
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      // main.tsx only mounts the app into the page; the end-to-end suite covers it in a real browser.
      exclude: ["src/main.tsx", "src/**/*.d.ts"],
      reporter: ["text", "lcov"],
      thresholds: {
        lines: 80,
        branches: 80,
        functions: 80,
        statements: 80,
      },
    },
  },
});
