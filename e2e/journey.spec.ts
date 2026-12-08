import { expect, test } from "@playwright/test";

test("student takes a sectional mock, survives a reload and sees the result", async ({
  page,
}) => {
  await page.goto("/");

  await page.getByLabel("Email").fill("e2e@example.com");
  await page.getByLabel("Password").fill("secret123");
  await page.getByRole("button", { name: "Log in" }).click();

  await expect(
    page.getByRole("heading", { name: "Set up your preparation" }),
  ).toBeVisible();
  await page.getByLabel(/HPRCA Patwari/).check();
  await page.getByText("20 min").click();
  await page.getByLabel("HP GK").check();
  await page.getByRole("button", { name: "Save and continue" }).click();

  await expect(page.getByRole("heading", { name: /Namaste/ })).toBeVisible();
  await page.getByRole("link", { name: "Start HP GK Sectional 1" }).click();
  await page.getByLabel(/I'm ready/).check();
  await page.getByRole("button", { name: "Start test" }).click();

  await expect(page.getByRole("timer")).toBeVisible();
  await page.getByLabel("Shimla").check();
  await page.getByRole("button", { name: "Save & next" }).click();
  await page.getByLabel("1948").check();
  await page.getByRole("button", { name: "Mark for review" }).click();

  // reload mid-exam: same question, answers and marks are still there
  await page.reload();
  await expect(page.getByRole("timer")).toBeVisible();
  await expect(page.getByLabel("1948")).toBeChecked();
  await expect(
    page.getByRole("button", { name: "Question 1, answered" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", {
      name: "Question 2, answered, marked for review",
    }),
  ).toBeVisible();

  await page
    .getByRole("banner")
    .getByRole("button", { name: "Submit" })
    .click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Submit" })
    .click();

  await expect(
    page.getByRole("heading", { name: "Result: HP GK Sectional 1" }),
  ).toBeVisible();
  await expect(
    page.getByRole("region", { name: "Score summary" }),
  ).toContainText("0.75 / 5");
});

test("admin can search the question bank", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill("admin@rozabhyas.in");
  await page.getByLabel("Password").fill("secret123");
  await page.getByRole("button", { name: "Log in" }).click();

  await expect(page.getByText("Showing 1–10 of 56")).toBeVisible();
  await page.getByLabel("Search questions").fill("Bhakra");
  await expect(page.getByText("Showing 1–1 of 1")).toBeVisible();
  await expect(page).toHaveURL(/search=Bhakra/);
});
