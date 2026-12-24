import { PHOTO, button, dialog, expect, pick, savedId, test } from "./support";

test("store manager adds a car, moves it and sends it to maintenance", async ({
  as,
  data,
}) => {
  await data.carModel();
  const [first, second] = ["north", "south"].map(
    (side) => `E2E ${side} ${data.stamp}`
  );
  await data.location(first);
  await data.location(second);
  const page = await as("store");
  const next = () => button(page, "Next").click();

  await page.goto("/cars");
  await page.getByRole("link", { name: "Add car" }).click();
  await pick(page, "model-make", `E2E ${data.stamp}`);
  await pick(page, "model-name", "Hatch");
  await expect(page.locator("#model-variant")).toContainText("Base");
  await next();

  await page.getByLabel("VIN").fill("too short");
  await next();
  await expect(
    page.getByText("VIN must have exactly 17 characters")
  ).toBeVisible();
  await page.getByLabel("VIN").fill(data.vin());
  await page.getByLabel("Year").fill("2021");
  await next();
  await page.getByLabel("Mileage").fill("12000");
  await next();
  await page.getByLabel("Purchase date").fill("2026-01-10");
  await page.getByLabel("Purchase price").fill("400000");
  await page.getByLabel("Selling price").fill("475000");
  await next();
  await page.locator("input[type=file]").first().setInputFiles([PHOTO]);
  await expect(page.locator("form li img")).toHaveCount(1);
  await next();
  await pick(page, "vehicle-location", first);
  await button(page, "Add car").click();
  const id = await savedId(page, "/cars");
  const { primaryImageId, galleryImageIds = [] } = await data.call<{
    primaryImageId: string;
    galleryImageIds?: string[];
  }>("GET", `/cars/${id}`);
  for (const file of new Set([primaryImageId, ...galleryImageIds]))
    data.removeLater(`/files/${file}/hard`);
  data.removeLater(`/cars/${id}`);

  await button(page, "Move").click();
  await dialog(page).getByRole("radio", { name: second }).click();
  await button(dialog(page), `Move to ${second}`).click();
  await expect(dialog(page)).toHaveCount(0);

  const changeStatus = async (to: string) => {
    await button(page, "Change status").click();
    await page.getByRole("menuitem", { name: to }).click();
    await expect(page.locator("h1 + div")).toContainText(to);
  };
  await changeStatus("Maintenance");
  await changeStatus("Available");

  await page.getByRole("tab", { name: "Movements" }).click();
  const movement = page.getByRole("tabpanel").locator("li").first();
  await expect(movement).toContainText(first);
  await expect(movement).toContainText(second);
});
