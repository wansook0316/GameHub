import { expect, test } from "@playwright/test";

test("hub lists registered games and opens Sokoban", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "GameHub" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Cat Yarn Sokoban" })).toBeVisible();

  await page.getByRole("button", { name: "Open Game" }).click();

  await expect(page.getByRole("button", { name: "Start" })).toBeVisible();
});
