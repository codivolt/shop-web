import { test, expect } from "@playwright/test";

test.describe("Login", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("http://localhost:3001/login");
  });

  test("shows the login form with phone input and send-code button", async ({
    page,
  }) => {
    await expect(page.getByText("ورود به رولچی")).toBeVisible();
    await expect(page.locator("#phone")).toBeVisible();
    await expect(page.getByRole("button", { name: "دریافت کد تایید" })).toBeVisible();
  });

  test("switches to the password tab", async ({ page }) => {
    await page.getByRole("button", { name: "ورود با رمز عبور" }).click();
    await expect(page.getByLabel(/رمز عبور/i)).toBeVisible({ timeout: 10000 });
    await expect(page.getByRole("button", { name: "ورود با کد تایید" })).toBeVisible();
  });

  test("navigates back to the shop via logo", async ({ page }) => {
    await Promise.all([
      page.waitForURL("http://localhost:3001/"),
      page.getByRole("link", { name: "رولچی" }).first().click(),
    ]);
    await expect(page).toHaveURL("http://localhost:3001/");
  });
});
