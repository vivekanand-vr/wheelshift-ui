import { PHOTO, button, expect, savedId, test } from "./support";

test("inspector files an inspection from the queue", async ({ as, data }) => {
  const car = await data.car();
  const page = await as("inspector");

  await page.goto("/inspections/queue");
  await page
    .getByRole("row")
    .filter({ hasText: car.vinNumber })
    .getByRole("link", { name: "Inspect" })
    .click();
  await page.waitForURL(`**/inspections/new?car=${car.id}`);

  await page.getByLabel("Exterior").fill("Dent on the left door");
  await page.getByLabel("Mechanical").fill("Worn brake pads");
  await page.getByLabel("Repairs needed").fill("Brake pads");
  await page.getByLabel("Estimated repair cost").fill("9000");
  await page.getByText("Fail", { exact: true }).click();
  await page.locator("input[type=file]").first().setInputFiles([PHOTO]);
  await expect(page.locator("form li img")).toHaveCount(1);
  await button(page, "Save inspection").click();

  const id = await savedId(page, "/inspections/cars");
  data.removeLater(`/car-inspections/${id}`);
  const { inspectionImageIds } = await data.call<{
    inspectionImageIds: string[];
  }>("GET", `/car-inspections/${id}`);
  expect(inspectionImageIds).toHaveLength(1);
  data.removeLater(`/files/${inspectionImageIds[0]}/hard`);

  await page.goto(`/cars/${car.id}`);
  await page.getByRole("tab", { name: "Inspections" }).click();
  await expect(page.getByRole("tabpanel")).toContainText("Fail");
});
