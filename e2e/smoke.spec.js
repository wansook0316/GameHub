import { expect, test } from "@playwright/test";

test("first imported stage can be cleared in the browser", async ({ page }) => {
  await page.goto("http://127.0.0.1:5174/");

  await page.getByRole("button", { name: /Living Room/i }).click();
  await page.getByRole("button", { name: /1-1 Cozy Warm-Up/i }).click();

  await expect(page.getByRole("heading", { name: "Cozy Warm-Up" })).toBeVisible();

  const solution = "DDLLULUURDLDRDRRUULRDDLLULUURD";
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
  await page.goto("http://127.0.0.1:5174/");

  await page.getByRole("button", { name: /Living Room/i }).click();
  await page.getByRole("button", { name: /1-1 Cozy Warm-Up/i }).click();
  await page.getByRole("button", { name: "Auto Solve" }).click();

  await expect(page.getByText("Stage Cleared", { exact: true })).toBeVisible({
    timeout: 10000,
  });
});
