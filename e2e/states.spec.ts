import { button, dialog, expect, test, type TestData } from "./support";
import { checkScreen, menuOf, settled } from "./screens";

/** One record of each kind; returns the pages that show them. */
async function records(data: TestData) {
  const car = await data.car();
  const client = await data.client();
  const { employeeId } = await data.call<{ employeeId: number }>(
    "GET",
    "/auth/me"
  );
  const lead = await data.create("/inquiries", {
    carId: car.id,
    clientId: client.id,
    inquiryType: "PURCHASE",
    message: "Is it still for sale?",
  });
  const inspection = await data.create("/car-inspections", {
    carId: car.id,
    inspectionDate: "2026-01-15",
    exteriorCondition: "Dent on the left door",
    inspectionPass: false,
  });
  const repair = await data.create("/financial-transactions", {
    carId: car.id,
    transactionType: "REPAIR",
    amount: 8500,
    paymentMethod: "CASH",
    transactionDate: "2026-01-20T06:30:00Z",
  });
  const task = await data.create("/tasks", {
    title: `E2E task ${data.stamp}`,
    assigneeId: employeeId,
    status: "TODO",
    priority: "HIGH",
  });
  const sold = await data.car();
  const sale = await data.create("/sales", {
    carId: sold.id,
    clientId: client.id,
    employeeId,
    saleDate: "2026-01-20T06:30:00Z",
    salePrice: 470_000,
    commissionRate: 2,
    paymentMethod: "CASH",
  });
  return [
    `/cars/${car.id}`,
    `/cars/${car.id}/edit`,
    `/inspections/cars/${inspection.id}`,
    `/clients/${client.id}`,
    `/leads/${lead.id}`,
    `/sales/${sale.id}`,
    `/transactions/${repair.id}`,
    `/tasks?task=${task.id}`,
    `/employees/${employeeId}`,
    `/employees/${employeeId}?tab=roles`,
    `/employees/${employeeId}?tab=permissions`,
    `/employees/${employeeId}?tab=data`,
  ];
}

test("records are accessible and fit a tablet", async ({ as, data }) => {
  test.setTimeout(240_000);
  const paths = await records(data);
  const page = await as("superAdmin");
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const path of [
    ...paths,
    "/cars/new",
    "/motorcycles/new",
    "/inspections/new",
  ]) {
    await page.goto(path);
    if (path.includes("?task=")) await expect(dialog(page)).toBeVisible();
    else await settled(page);
    await checkScreen(page, path);
  }
});

test("forms are accessible and fit a tablet", async ({ as }) => {
  test.setTimeout(240_000);
  const page = await as("superAdmin");
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const [path, name] of [
    ["/locations", "Add location"],
    ["/vehicle-models", "Add model"],
    ["/leads", "New lead"],
    ["/clients", "Add client"],
    ["/sales", "New sale"],
    ["/transactions", "New transaction"],
    ["/tasks", "New task"],
    ["/calendar", "New appointment"],
    ["/employees", "Add employee"],
    ["/settings/templates", "Add template"],
    ["/profile", "Change password"],
  ]) {
    await page.goto(path);
    await settled(page);
    await button(page, name).first().click();
    await expect(dialog(page)).toBeVisible();
    await checkScreen(page, `${path}: ${name}`);
  }
});

test("missing records say so", async ({ as }) => {
  const page = await as("superAdmin");
  for (const path of [
    "/cars",
    "/motorcycles",
    "/locations",
    "/inspections/cars",
    "/leads",
    "/clients",
    "/reservations",
    "/sales",
    "/transactions",
    "/employees",
  ]) {
    await page.goto(`${path}/999999`);
    await expect(page.getByText("Not found", { exact: true })).toBeVisible();
  }
});

test("every page says when the server does not answer", async ({ as }) => {
  test.setTimeout(240_000);
  const page = await as("superAdmin");
  const paths = await menuOf(page);
  await page.route(
    (url) => url.pathname.startsWith("/api/v1/"),
    (route) =>
      route.request().url().includes("/auth/")
        ? route.continue()
        : route.fulfill({
            status: 500,
            headers: { "Access-Control-Allow-Origin": "*" },
            json: { status: 500, detail: "The database is resting" },
          })
  );
  for (const path of paths) {
    await page.goto(path);
    await expect
      .soft(page.getByRole("button", { name: "Retry" }).first(), path)
      .toBeVisible();
  }
});
