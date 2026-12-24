import { button, dialog, expect, field, pick, savedId, test } from "./support";

test("salesperson takes a lead from the first question to the sale", async ({
  as,
  data,
}) => {
  const car = await data.car();
  const page = await as("sales");
  const client = `E2E client ${data.stamp}`;

  await page.goto("/clients");
  await button(page, "Add client").first().click();
  await field(page, "name").fill(client);
  await field(page, "email").fill(`client.${data.stamp}@example.com`);
  await button(dialog(page), "Save").click();
  // The client takes the reservation along
  const clientId = await savedId(page, "/clients");
  data.removeLater(`/clients/${clientId}`);

  await page.goto(`/cars/${car.id}`);
  await button(page, "New lead").click();
  await pick(page, "party-client", client);
  await page.getByLabel("What the client asked").fill("Is it still for sale?");
  await button(dialog(page), "Save").click();
  data.removeLater(`/inquiries/${await savedId(page, "/leads")}`);

  await button(page, "Start working").click();
  await page
    .getByLabel("Response", { exact: true })
    .fill("It is, shall I hold it?");
  await button(page, "Save response").click();
  await expect(page.getByText(/^Written/)).toBeVisible();

  await button(page, "Convert to reservation").click();
  await field(page, "depositAmount").fill("25000");
  await button(dialog(page), "Reserve").click();
  await savedId(page, "/reservations");

  await button(page, "Mark deposit paid").click();
  await button(page, "Complete sale").click();
  await expect(field(page, "salePrice")).toHaveValue(/475/);
  await dialog(page).getByText("Loan", { exact: true }).click();
  await button(dialog(page), "Record sale").click();
  data.removeLater(`/sales/${await savedId(page, "/sales")}`);
  await expect(page.getByText(`Sold to ${client}`)).toBeVisible();

  await page.goto(`/cars/${car.id}`);
  await expect(page.locator("h1 + div")).toContainText("Sold");
  await page.goto(`/clients/${clientId}`);
  await page.getByRole("tab", { name: "Purchases" }).click();
  await expect(
    page.getByRole("tabpanel").locator('a[href^="/sales/"]')
  ).toHaveCount(1);
});
