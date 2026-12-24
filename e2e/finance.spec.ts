import { button, dialog, expect, field, pick, savedId, test } from "./support";

test("finance checks a sale in the ledger and adds a repair", async ({
  as,
  data,
}) => {
  const car = await data.car();
  const client = await data.client();
  const seller = await data.call<{ employeeId: number }>("GET", "/auth/me");
  const sale = await data.call("POST", "/sales", {
    carId: car.id,
    clientId: client.id,
    employeeId: seller.employeeId,
    saleDate: new Date(Date.now() - 60_000).toISOString(),
    salePrice: 470_000,
    commissionRate: 2,
    paymentMethod: "CASH",
  });
  data.removeLater(`/sales/${sale.id}`);
  const page = await as("finance");

  await page.goto(`/sales/${sale.id}`);
  await page.locator('main a[href^="/transactions/"]').click();
  await savedId(page, "/transactions");
  await expect(page.getByText(/^Created by sale/)).toBeVisible();
  await expect(button(page, "Edit")).toHaveCount(0);
  await expect(button(page, "Delete")).toHaveCount(0);

  await page.goto("/transactions?transactionType=REPAIR");
  const totals = page.getByRole("main").locator("dl").first();
  await expect(totals).toBeVisible();
  const before = await totals.innerText();
  await button(page, "New transaction").first().click();
  await dialog(page).getByText("Repair", { exact: true }).click();
  await pick(page, "transaction-vehicle", car.vinNumber, "Sold");
  await field(page, "amount").fill("8500");
  await field(page, "vendorName").fill(`E2E garage ${data.stamp}`);
  await button(dialog(page), "Save").click();
  await expect(dialog(page)).toHaveCount(0);
  await expect(totals).not.toHaveText(before);

  await page.getByText(`E2E garage ${data.stamp}`).click();
  data.removeLater(
    `/financial-transactions/${await savedId(page, "/transactions")}`
  );
  await expect(button(page, "Edit")).toBeVisible();
});
