import { test, expect } from "@playwright/test";

const BASE = "http://localhost:3001";

test.describe("Blog", () => {
  test("loads the blog list page", async ({ page }) => {
    await page.goto(`${BASE}/blog`);
    await expect(
      page.getByRole("heading", { name: "بلاگ" })
    ).toBeVisible();
  });

  test("navigates to the blog from the header", async ({ page }) => {
    await page.goto(`${BASE}/`);
    await page.getByRole("link", { name: "بلاگ" }).first().click();
    await expect(page).toHaveURL(/\/blog$/);
  });

  test("opens an article detail page when one exists", async ({ page }) => {
    await page.goto(`${BASE}/blog`);

    const firstArticle = page.locator('a[href^="/blog/"]').first();
    if ((await firstArticle.count()) > 0) {
      await firstArticle.click();
      await expect(page).toHaveURL(/\/blog\/.+/);
      await expect(page.locator("h1")).toBeVisible();
    }
  });
});