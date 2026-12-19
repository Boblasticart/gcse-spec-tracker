import { expect, test } from "@playwright/test";

import { startSignUp, typeCode, uniqueEmail, waitForCode } from "./helpers";

/** J15: after signing up, students pick their year and school (or subjects by hand). */

async function toWelcome(page: import("@playwright/test").Page): Promise<void> {
  const email = uniqueEmail("welcome");
  await startSignUp(page, email);
  await typeCode(page, await waitForCode(email));
  await expect(page).toHaveURL(/\/welcome\?next=%2Fdashboard$/);
  await expect(page.getByRole("heading", { level: 1, name: /Welcome/ })).toBeVisible();
}

test("picking a school ticks its subjects, and the choices set up the dashboard", async ({ page }) => {
  await toWelcome(page);
  const start = page.getByRole("button", { name: "Start tracking" });
  await expect(start).toBeDisabled();

  // Other app pages send the student back here until they finish.
  await page.goto("/spec/phy");
  await expect(page).toHaveURL(/\/welcome\?next=%2Fspec%2Fphy$/);

  await page.getByLabel("Year 11").check();
  await page.getByLabel("Search for your school").fill("crofton school");
  const results = page.getByRole("list", { name: "Matching schools" });
  await results.getByRole("button", { name: /^Crofton School/ }).first().click();
  await expect(page.getByTestId("chosen-school")).toContainText("Crofton School");

  // The school's subjects come ticked; untick one, check the boards include the ones we don't have yet.
  await expect(page.getByLabel("Maths", { exact: true })).toBeChecked();
  await expect(page.getByLabel("Combined Science", { exact: true })).toBeChecked();
  await expect(page.getByLabel("Combined Science exam board").locator("option", { hasText: "AQA 8464 Trilogy (not on the site yet)" })).toBeDisabled();
  await page.getByLabel("Physics", { exact: true }).uncheck();
  await expect(page.getByLabel("Physics exam board")).toHaveCount(0);

  await start.click();
  await expect(page).toHaveURL(/\/spec\/phy$/);
  const docs = (await (await page.request.get("/api/docs")).json()) as { docs: { path: string; data: Record<string, unknown> }[] };
  const profile = docs.docs.find((d) => d.path === "settings/profile")?.data as { year: string; school: { name: string } };
  expect(profile.year).toBe("11");
  expect(profile.school.name).toBe("Crofton School");
  const boards = docs.docs.find((d) => d.path === "settings/boards")?.data as { boards: Record<string, string> };
  expect(boards.boards.physics).toBe("");
  expect(boards.boards.maths).not.toBe("");

  // Finished: the welcome page now goes straight on.
  await page.goto("/welcome");
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.locator('[data-subject="phy"]')).toHaveCount(0);
});

test("a school that isn't listed: subjects are picked by hand", async ({ page }) => {
  await toWelcome(page);
  await page.getByLabel("Other / resitting").check();
  await page.getByLabel("Search for your school").fill("zzqq no such school");
  await expect(page.getByRole("status").filter({ hasText: "No schools match that." })).toBeVisible();
  await page.getByRole("button", { name: "My school isn't listed" }).click();
  await expect(page.getByLabel("English Language", { exact: true })).toBeChecked();
  await expect(page.getByLabel("Geography", { exact: true })).not.toBeChecked();
  await page.getByLabel("Geography", { exact: true }).check();
  await page.getByRole("button", { name: "Start tracking" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  const docs = (await (await page.request.get("/api/docs")).json()) as { docs: { path: string; data: Record<string, unknown> }[] };
  expect(docs.docs.find((d) => d.path === "settings/profile")?.data).toMatchObject({ year: "other", school: null });
  expect((docs.docs.find((d) => d.path === "settings/boards")?.data as { boards: Record<string, string> }).boards.geography).toBe("geo");
});
