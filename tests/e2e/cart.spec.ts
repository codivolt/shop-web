import { test, expect } from "@playwright/test";

test.describe("Shopping cart", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("http://localhost:3001/products");
    await Promise.all([
      page.waitForURL(/.*\/products\//),
      page.locator("article").first().locator("a").first().click(),
    ]);
    await page.getByRole("button", { name: "افزودن به سبد خرید" }).click();
    await expect(page.getByText("محصول به سبد خرید اضافه شد")).toBeVisible();
  });

  test("opens the cart and shows the added item", async ({ page }) => {
    await Promise.all([
      page.waitForURL("http://localhost:3001/cart"),
      page.getByRole("link", { name: "سبد خرید" }).first().click(),
    ]);
    // Wait for cart items to render
    await expect(page.getByRole("link", { name: /توتون|کاغذ|فیلتر/ }).first()).toBeVisible({ timeout: 15000 });
    await expect(page.getByText("خلاصه سفارش")).toBeVisible();
  });

  test("redirects to login when checking out as guest", async ({ page }) => {
    await page.getByRole("link", { name: "سبد خرید" }).first().click();
    await expect(page.getByRole("link", { name: /توتون|کاغذ|فیلتر/ }).first()).toBeVisible({ timeout: 15000 });
    await page.getByRole("link", { name: "ادامه و ثبت سفارش" }).click({ force: true });
    await expect(page).toHaveURL(/.*\/login/);
  });
});
