import { test, expect } from "@playwright/test";

test.describe("Orders", () => {
  test("redirects to login when not authenticated", async ({ page }) => {
    await page.goto("http://localhost:3001/orders");
    await expect(page).toHaveURL(/.*\/login/);
  });
});
