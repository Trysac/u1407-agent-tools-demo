import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { routes } from "./routes";

// The accessibility gate: zero serious or critical axe violations (WCAG 2.2 A and AA) on every route.
// Factory-owned file: agents must not edit it.
const BLOCKING = new Set(["serious", "critical"]);

for (const route of routes) {
  test(`${route.name} has no serious accessibility violations`, async ({ page }) => {
    await page.goto(route.path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
      .analyze();
    const blocking = results.violations
      .filter((violation) => BLOCKING.has(violation.impact ?? ""))
      .map((violation) => `${violation.id} (${violation.impact}): ${violation.help}`);
    expect(blocking).toEqual([]);
  });
}
