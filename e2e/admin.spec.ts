import { button, dialog, expect, field, pick, test } from "./support";

test("admin adds an employee with a role and a location limit", async ({
  as,
  data,
}) => {
  const location = await data.location();
  const page = await as("admin");
  const name = `E2E employee ${data.stamp}`;

  await page.goto("/employees");
  await button(page, "Add employee").click();
  await field(page, "name").fill(name);
  await field(page, "email").fill(`employee.${data.stamp}@example.com`);
  await field(page, "position").fill("Yard assistant");
  await dialog(page).getByText("Set a password", { exact: true }).click();
  await page.locator("input[name=newPassword]").fill("yard-pass-1");
  await page.locator("input[name=confirmation]").fill("yard-pass-1");
  await button(dialog(page), "Save").click();
  await page.waitForURL(/\/employees\/\d+/);
  const id = Number(new URL(page.url()).pathname.split("/").pop());
  data.removeLater(`/employees/${id}`);

  await page.getByRole("tab", { name: "Roles" }).click();
  await button(page, "Add Store manager").click();
  await expect(button(dialog(page), "Add role")).toBeDisabled();
  await dialog(page).getByRole("textbox").fill(name);
  await button(dialog(page), "Add role").click();
  await expect(dialog(page)).toHaveCount(0);

  await page.getByRole("tab", { name: "Data access" }).click();
  await button(page, "Add limit").click();
  await pick(page, "limit-location", location.name);
  await field(page, "confirm").fill(name);
  await button(dialog(page), "Save").click();
  await expect(dialog(page)).toHaveCount(0);
  await expect(page.getByRole("tabpanel")).toContainText(location.name);

  await page.getByRole("link", { name: "Changes" }).click();
  await page.waitForURL(/audit-log/);
  const log = page.getByRole("main");
  await expect(log.getByText(/role/i).first()).toBeVisible();
  await expect(log.getByText(/data scope|limit/i).first()).toBeVisible();
  await expect(log.locator("tbody tr")).toHaveCount(3);
});
