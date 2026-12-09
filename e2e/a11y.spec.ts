import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// fails on serious and critical WCAG 2.1 A/AA violations
async function expectNoA11yViolations(page: Page, screen: string) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  const blocking = violations.filter(
    (v) => v.impact === "serious" || v.impact === "critical",
  );
  const summary = blocking.map(
    (v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target).join(", ")}`,
  );
  expect(summary, `accessibility violations on ${screen}`).toEqual([]);
}

async function logIn(page: Page, email: string) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("secret123");
  await page.getByRole("button", { name: "Log in" }).click();
}

test("student screens have no serious accessibility issues", async ({
  page,
}) => {
  await page.goto("/login");
  await expect(page.getByRole("button", { name: "Log in" })).toBeVisible();
  await expectNoA11yViolations(page, "login");

  // validation errors shown
  await page.getByRole("button", { name: "Log in" }).click();
  await expectNoA11yViolations(page, "login with errors");

  await logIn(page, "a11y@example.com");
  await expect(
    page.getByRole("heading", { name: "Set up your preparation" }),
  ).toBeVisible();
  await expectNoA11yViolations(page, "onboarding");

  await page.getByLabel(/HPRCA Patwari/).check();
  await page.getByText("20 min").click();
  await page.getByLabel("HP GK").check();
  await page.getByRole("button", { name: "Save and continue" }).click();
  await expect(page.getByRole("heading", { name: /Namaste/ })).toBeVisible();
  await expectNoA11yViolations(page, "dashboard");

  await page.goto("/mocks");
  await expect(
    page.getByRole("link", { name: "Start HP GK Sectional 1" }),
  ).toBeVisible();
  await expectNoA11yViolations(page, "mock list");

  await page.getByRole("link", { name: "Start HP GK Sectional 1" }).click();
  await expect(page.getByRole("button", { name: "Start test" })).toBeVisible();
  await expectNoA11yViolations(page, "instructions");

  await page.getByLabel(/I'm ready/).check();
  await page.getByRole("button", { name: "Start test" }).click();
  await expect(page.getByRole("timer")).toBeVisible();
  await page.getByLabel("Shimla").check();
  await expectNoA11yViolations(page, "exam");

  await page
    .getByRole("banner")
    .getByRole("button", { name: "Submit" })
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expectNoA11yViolations(page, "submit dialog");

  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Submit" })
    .click();
  await expect(
    page.getByRole("heading", { name: "Result: HP GK Sectional 1" }),
  ).toBeVisible();
  await expectNoA11yViolations(page, "result");

  await page.goto("/admin/questions");
  await expect(page.getByRole("main")).toBeVisible();
  await expectNoA11yViolations(page, "admin page as a student");

  await page.goto("/no-such-page");
  await expect(page.getByRole("main")).toBeVisible();
  await expectNoA11yViolations(page, "not found");
});

test("admin question bank has no serious accessibility issues", async ({
  page,
}) => {
  await logIn(page, "admin@rozabhyas.in");
  await expect(page.getByText("Showing 1–10 of 56")).toBeVisible();
  await expectNoA11yViolations(page, "question bank");

  await page.getByLabel("Search questions").fill("zzzz-no-match");
  await expect(page.getByText(/no questions/i)).toBeVisible();
  await expectNoA11yViolations(page, "question bank empty state");
});
