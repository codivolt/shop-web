import { test, expect } from "@playwright/test";

test.describe("Product detail page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("http://localhost:3001/products");
    await page.locator("article").first().locator("a").first().click();
    await expect(page.locator("h1").first()).toBeVisible();
  });

  test("shows product name, price and stock badge", async ({ page }) => {
    await expect(page.getByText("قیمت و خرید")).toBeVisible();
    await expect(
      page.getByText("موجود در انبار").or(page.getByText("ناموجود"))
    ).toBeVisible();
  });

  test("adds a product to the cart and shows a toast", async ({ page }) => {
    await page.getByRole("button", { name: "افزودن به سبد خرید" }).click();
    await expect(page.getByText("محصول به سبد خرید اضافه شد")).toBeVisible();
  });

  test("navigates back to the shop from the product page", async ({ page }) => {
    await Promise.all([
      page.waitForURL("http://localhost:3001/products"),
      page.getByRole("link", { name: "فروشگاه" }).first().click(),
    ]);
    await expect(page).toHaveURL("http://localhost:3001/products");
  });
});
