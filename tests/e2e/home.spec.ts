import { test, expect } from "@playwright/test";

test.describe("Home page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("http://localhost:3001/");
  });

  test("loads the storefront with hero, categories and new arrivals", async ({
    page,
  }) => {
    await expect(page.locator("body")).toContainText("رولچی");
    await expect(page.locator("body")).toContainText("دسته‌بندی رولچی");
    await expect(page.locator("body")).toContainText("رولت رو از کجا شروع می‌کنی؟");
  });

  test("navigates to the shop from the hero call-to-action", async ({
    page,
  }) => {
    await Promise.all([
      page.waitForURL("http://localhost:3001/products"),
      page.getByRole("link", { name: "ورود به فروشگاه" }).click(),
    ]);
    await expect(page).toHaveURL("http://localhost:3001/products");
  });
});
