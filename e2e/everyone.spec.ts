import { button, dialog, expect, test } from "./support";

test("a new task arrives live and opens from the message", async ({
  as,
  data,
}) => {
  const password = "first-pass-1";
  const { id, email } = await data.employee("STORE_MANAGER", password);
  const page = await as({ email, password });
  const title = `E2E task ${data.stamp}`;

  const task = await data.call("POST", "/tasks", {
    title,
    assigneeId: id,
    status: "TODO",
    priority: "HIGH",
  });
  data.removeLater(`/tasks/${task.id}`);

  await expect(
    page.locator("[data-sonner-toast]").filter({ hasText: title })
  ).toBeVisible();
  await button(page, "Open").click();
  await page.waitForURL(`**/tasks?task=${task.id}`);
  await expect(dialog(page)).toContainText(title);
});

test("changing the password signs out the other devices", async ({
  as,
  data,
}) => {
  const { email } = await data.employee("SALES", "first-pass-1");
  const page = await as({ email, password: "first-pass-1" });
  const other = await as({ email, password: "first-pass-1" });

  await page.goto("/profile");
  await button(page, "Change password").click();
  await page.locator("[name=currentPassword]").fill("not this one");
  await page.locator("[name=newPassword]").fill("second-pass-2");
  await page.locator("[name=confirmation]").fill("second-pass-2");
  await button(dialog(page), "Change password").click();
  await expect(page.locator("[data-slot=form-message]")).toBeVisible();
  await page.locator("[name=currentPassword]").fill("first-pass-1");
  await button(dialog(page), "Change password").click();
  await expect(dialog(page)).toHaveCount(0);

  await other.goto("/tasks?view=list");
  await other.waitForURL(/\/login\?next=/);
  await other.getByLabel("Email").fill(email);
  await other.locator("input[type=password]").fill("second-pass-2");
  await button(other, "Sign In").click();
  // Back on the page that asked for the sign-in
  await other.waitForURL(
    ({ pathname, search }) => pathname + search === "/tasks?view=list"
  );
});
