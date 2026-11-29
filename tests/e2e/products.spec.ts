import { test, expect } from "@playwright/test";

test.describe("Products catalog", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("http://localhost:3001/products");
  });

  test("loads the product grid", async ({ page }) => {
    await expect(
      page.getByRole("heading", { name: "همه محصولات" })
    ).toBeVisible();
    await expect(page.locator("article").first()).toBeVisible();
  });

  test("filters products by category", async ({ page }) => {
    await page.getByRole("link", { name: "همه دسته‌ها" }).click();
    await Promise.all([
      page.waitForURL(/.*category=/),
      page.getByRole("link", { name: "توتون" }).first().click(),
    ]);
    await expect(page).toHaveURL(/.*category=/);
    await expect(page.locator("article").first()).toBeVisible();
  });

  test("applies a price range filter", async ({ page }) => {
    await page.locator("#min").first().fill("100000");
    await page.locator("#max").first().fill("500000");
    await page.getByRole("button", { name: "اعمال فیلتر" }).click();
    await expect(page).toHaveURL(/.*min=/);
    await expect(page).toHaveURL(/.*max=/);
  });

  test("clears all filters", async ({ page }) => {
    await page.locator("#min").first().fill("100000");
    await page.getByRole("button", { name: "اعمال فیلتر" }).click();
    await page.getByRole("link", { name: /حذف همه فیلترها/ }).click();
    await expect(page).not.toHaveURL(/.*min=/);
  });
});
