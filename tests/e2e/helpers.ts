import { randomUUID } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

import { expect, type APIRequestContext, type Page } from "@playwright/test";

export const PASSWORD = "purple turtles dance at noon";
const MAIL_DIR = join(process.cwd(), process.env.MAIL_DIR ?? ".mail");

export const uniqueEmail = (tag = "e2e"): string => `${tag}-${randomUUID().slice(0, 8)}@example.test`;

interface StoredMail {
  to: string;
  kind: string;
  code?: string;
  sentAt: string;
}

export async function mailsTo(email: string): Promise<StoredMail[]> {
  let names: string[] = [];
  try {
    names = await readdir(MAIL_DIR);
  } catch {
    return [];
  }
  const all = await Promise.all(
    names.filter((n) => n.endsWith(".json")).map(async (n) => JSON.parse(await readFile(join(MAIL_DIR, n), "utf8")) as StoredMail),
  );
  return all.filter((m) => m.to === email).sort((a, b) => a.sentAt.localeCompare(b.sentAt));
}

/** Waits for the newest code emailed to `email` (optionally one different from `not`). */
export async function waitForCode(email: string, not?: string): Promise<string> {
  let code: string | undefined;
  await expect
    .poll(
      async () => {
        const otp = (await mailsTo(email)).filter((m) => m.kind === "otp" && m.code && m.code !== not).at(-1);
        code = otp?.code;
        return code;
      },
      { timeout: 10_000, message: `waiting for a code to ${email}` },
    )
    .toBeTruthy();
  return code as string;
}

export async function setClock(request: APIRequestContext, offsetMs: number): Promise<void> {
  const res = await request.post("/api/test/clock", { data: { offsetMs } });
  expect(res.ok()).toBe(true);
}

export function codeBoxes(page: Page) {
  return page.getByRole("group", { name: "6-digit code" }).getByRole("textbox");
}

export async function typeCode(page: Page, code: string): Promise<void> {
  await codeBoxes(page).first().click();
  await page.keyboard.type(code);
}

/**
 * The server limits sign-ups per IP address (20 an hour). Every test runs from
 * the same machine, so each new account comes from its own made-up address,
 * passed the way the hosting proxy would.
 */
async function giveOwnAddress(page: Page): Promise<void> {
  const n = randomUUID().replace(/-/g, "");
  const ip = `10.${parseInt(n.slice(0, 2), 16)}.${parseInt(n.slice(2, 4), 16)}.${parseInt(n.slice(4, 6), 16)}`;
  await page.context().setExtraHTTPHeaders({ "x-real-ip": ip });
}

/** Fills the sign-up form and lands on the code screen. */
export async function startSignUp(page: Page, email: string, next?: string): Promise<void> {
  await giveOwnAddress(page);
  await page.goto(next ? `/auth/sign-up?next=${encodeURIComponent(next)}` : "/auth/sign-up");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Make my account" }).click();
  await expect(page).toHaveURL(/\/auth\/verify/);
  await expect(page.getByRole("heading", { name: "Check your email" })).toBeVisible();
}

export const wrongCode = (code: string): string => (code === "000000" ? "111111" : "000000");

/** A form alert with this text (Next.js has its own hidden route-announcer alert too). */
export function alert(page: Page, text: string) {
  return page.getByRole("alert").filter({ hasText: text });
}

/**
 * Skips the welcome page by saving a profile straight to the account (the
 * welcome page itself is tested in welcome.spec.ts). Subjects and boards are
 * left as they were, so the eight default subjects show.
 */
export async function finishWelcome(page: Page, next = "/dashboard"): Promise<void> {
  await expect(page).toHaveURL(/\/welcome/);
  const origin = new URL(page.url()).origin;
  const res = await page.request.put("/api/docs", {
    headers: { Origin: origin },
    data: { changes: [{ path: "settings/profile", data: { year: "10", school: null, v: 1 }, baseVersion: 0 }] },
  });
  expect(res.ok()).toBe(true);
  await page.goto(next);
  await expect(page).toHaveURL(new RegExp(`${next.replace(/[/.]/g, "\\$&")}$`));
}

/** Makes a new verified account, skips the welcome page and lands on the dashboard. */
export async function signUpAndVerify(page: Page, email = uniqueEmail()): Promise<string> {
  await startSignUp(page, email);
  await typeCode(page, await waitForCode(email));
  await finishWelcome(page);
  return email;
}

/** Signs in an existing account (with its code) and lands on `next`. */
export async function signIn(page: Page, email: string, next = "/dashboard"): Promise<void> {
  const before = (await mailsTo(email)).filter((m) => m.kind === "otp").at(-1)?.code;
  await page.goto(`/auth/sign-in?next=${encodeURIComponent(next)}`);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/auth\/verify/);
  await typeCode(page, await waitForCode(email, before));
  await expect(page).toHaveURL(new RegExp(`${next.replace(/[/.]/g, "\\$&")}$`));
}

export async function expectSaved(page: Page): Promise<void> {
  await expect(page.getByTestId("sync-status")).toHaveAttribute("data-state", "saved");
}
