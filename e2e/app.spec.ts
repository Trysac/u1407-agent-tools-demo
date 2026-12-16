import { expect, test } from "@playwright/test";

test("denying a cancel order request leaves the order untouched", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("button", { name: "Cancel order A-1002" }).click();
  await expect(page.getByRole("alertdialog")).toBeVisible();
  await page.getByRole("button", { name: "Deny action" }).click();
  const status = page.getByRole("status");
  await expect(status).toHaveText("Understood, I did not cancel order A-1002.");
  const orders = page.getByRole("table", { name: "Orders" });
  await expect(orders.getByRole("row", { name: /A-1002/ })).toContainText("processing");
});

test("confirming a cancel order request changes the order and shows the trace", async ({
  page,
}) => {
  await page.goto("./");
  await page.getByRole("button", { name: "Cancel order A-1002" }).click();
  await page.getByRole("button", { name: "Confirm action" }).click();
  await expect(page.getByRole("status")).toHaveText("Order A-1002 is now cancelled.");
  const orders = page.getByRole("table", { name: "Orders" });
  await expect(orders.getByRole("row", { name: /A-1002/ })).toContainText("cancelled");
  const trace = page.getByRole("table", { name: "Agent trace" });
  await expect(trace.getByRole("row")).toHaveCount(4);
});

test("the eval suite meets its threshold in the browser", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("button", { name: "Run evals" }).click();
  await expect(page.getByText("Evals 10/10 (100%), need 90%: PASS")).toBeVisible();
});
