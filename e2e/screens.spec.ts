import { DEMO_USERS, expect, test } from "./support";
import { checkScreen, menuOf, problemsOf, settled } from "./screens";

/** Pages that a role reaches without its menu */
const PERSONAL = ["/profile", "/notifications", "/settings/notifications"];
/** One page each role may not open; the super admin may open all */
const CLOSED: Partial<Record<keyof typeof DEMO_USERS, string>> = {
  sales: "/audit-log",
  inspector: "/transactions",
  finance: "/access-control",
  store: "/employees",
};
for (const user of Object.keys(DEMO_USERS) as (keyof typeof DEMO_USERS)[]) {
  test(`${user} can use every page of the menu`, async ({ as }) => {
    test.setTimeout(240_000);
    const page = await as(user);
    await page.emulateMedia({ reducedMotion: "reduce" });
    const paths = [...(await menuOf(page)), ...PERSONAL];
    for (const path of paths) {
      await test.step(path, async () => {
        await page.goto(path);
        await settled(page);
        await expect(page.getByText("Access Denied")).toHaveCount(0);
        await expect(page.getByText("Something went wrong")).toHaveCount(0);
        await checkScreen(page, path);
      });
    }
    const closed = CLOSED[user];
    if (closed) {
      expect(paths).not.toContain(closed);
      await page.goto(closed);
      await expect(page.getByText("Access Denied")).toBeVisible();
    }
  });
}

test("every page is accessible in dark mode", async ({ as }) => {
  test.setTimeout(240_000);
  const page = await as("superAdmin");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.getByRole("button", { name: "Switch to dark mode" }).click();
  for (const path of [...(await menuOf(page)), ...PERSONAL]) {
    await page.goto(path);
    await settled(page);
    await expect(page.locator("html")).toHaveClass(/dark/);
    expect.soft(await problemsOf(page), path).toEqual([]);
  }
});

test("the sign-in page is accessible", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/login");
  await expect(page.getByLabel("Email")).toBeVisible();
  await page.waitForTimeout(1000); // the form fades in
  expect(await problemsOf(page)).toEqual([]);
});
