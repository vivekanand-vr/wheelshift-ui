import { button, dialog, expect, field, pick, test } from "./support";

test("a shared record opens and can be edited without the role for it", async ({
  as,
  data,
}) => {
  const { id } = await data.create("/financial-transactions", {
    transactionType: "FEE",
    amount: 1200,
    paymentMethod: "CASH",
    transactionDate: "2026-01-20T06:30:00Z",
  });
  const path = `/transactions/${id}`;
  const [owner, inspector] = [await as("superAdmin"), await as("inspector")];

  await inspector.goto(path);
  await expect(inspector.getByText("No access")).toBeVisible();

  await owner.goto(path);
  await button(owner, "Share access").click();
  await pick(owner, "share-employee", "inspector");
  await dialog(owner).getByText("Write", { exact: true }).click();
  await button(dialog(owner), "Share").click();
  const removeAccess = button(dialog(owner), "Remove this access");
  await expect(removeAccess).toHaveCount(1);

  await inspector.reload();
  await button(inspector, "Edit").click();
  await field(inspector, "vendorName").fill("City works");
  await button(dialog(inspector), "Save").click();
  await expect(dialog(inspector)).toHaveCount(0);
  await expect(inspector.getByRole("main")).toContainText("City works");
  await expect(button(inspector, "Delete")).toHaveCount(0);
  await expect(button(inspector, "Share access")).toHaveCount(0);

  await removeAccess.click();
  await dialog(owner)
    .getByRole("button", { name: /stop|remove/i })
    .last()
    .click();
  await expect(removeAccess).toHaveCount(0);
  await inspector.reload();
  await expect(inspector.getByText("No access")).toBeVisible();
});
