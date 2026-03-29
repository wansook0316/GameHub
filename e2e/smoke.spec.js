import { expect, test } from "@playwright/test";

test("first imported stage can be cleared in the browser", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("http://127.0.0.1:5174/");

  await page.getByRole("button", { name: "Start" }).click();
  await page.getByRole("button", { name: /World 1/i }).click();
  await page.getByRole("button", { name: /1-1 Cabinet Shuffle/i }).click();

  await expect(page.getByRole("heading", { name: "Cabinet Shuffle" })).toBeVisible();

  const solution = "LUUURRDLRDRDDLLURDRUU";
  const keyMap = {
    U: "ArrowUp",
    D: "ArrowDown",
    L: "ArrowLeft",
    R: "ArrowRight",
  };

  for (const token of solution) {
    await page.keyboard.press(keyMap[token]);
  }

  await expect(page.getByText("Stage Cleared", { exact: true })).toBeVisible();
});

test("auto solve clears the first imported stage", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("http://127.0.0.1:5174/");

  await page.getByRole("button", { name: "Start" }).click();
  await page.getByRole("button", { name: /World 1/i }).click();
  await page.getByRole("button", { name: /1-1 Cabinet Shuffle/i }).click();
  await page.getByRole("button", { name: "Solve" }).click();

  await expect(page.getByText("Stage Cleared", { exact: true })).toBeVisible({
    timeout: 10000,
  });
});
