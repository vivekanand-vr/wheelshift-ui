import {
  expect,
  test as base,
  type Locator,
  type Page,
} from "@playwright/test";

const API = process.env.E2E_API_URL ?? "http://localhost:8080/api/v1";
/** Password of the demo users that the backend's seed data creates */
const PASSWORD = process.env.E2E_PASSWORD ?? "admin123";

export const DEMO_USERS = {
  superAdmin: "superadmin@wheelshift.com",
  admin: "admin@wheelshift.com",
  sales: "sales.manager@wheelshift.com",
  inspector: "inspector@wheelshift.com",
  finance: "finance@wheelshift.com",
  store: "store@wheelshift.com",
};

type Method = "GET" | "POST" | "PUT" | "DELETE";

interface Record {
  id: number;
  name: string;
}

/** Talks to the API as the super admin, to prepare and remove test records. */
export class TestData {
  /** Marks everything one test makes */
  readonly stamp = Date.now().toString(36).slice(-6) + randomLetters(2);
  private token = "";
  private cars = 0;
  private paths: string[] = [];

  async signIn() {
    const { accessToken } = await this.call<{ accessToken: string }>(
      "POST",
      "/auth/login",
      { email: DEMO_USERS.superAdmin, password: PASSWORD }
    );
    this.token = accessToken;
  }

  async call<T = Record>(method: Method, path: string, body?: object) {
    const response = await fetch(API + path, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
      },
      body: body && JSON.stringify(body),
    });
    const reply = await response.json().catch(() => null);
    if (!response.ok) {
      throw new Error(
        `${method} ${path}: ${response.status} ${reply?.detail ?? ""}`
      );
    }
    return reply?.data as T;
  }

  /** Deletes the record after the test; the last one added goes first. */
  removeLater(path: string) {
    this.paths.push(path);
  }

  async clean() {
    const failed: string[] = [];
    for (const path of this.paths.reverse()) {
      await this.call("DELETE", path).catch((error: Error) =>
        failed.push(error.message)
      );
    }
    expect(failed, "test records that could not be removed").toEqual([]);
  }

  /** Makes a record that goes again after the test */
  async create<T = Record>(path: string, body: object) {
    const record = await this.call<T & Record>("POST", path, body);
    this.removeLater(`${path}/${record.id}`);
    return record;
  }

  client(name = `E2E client ${this.stamp}`) {
    return this.create("/clients", {
      name,
      email: `client.${this.stamp}@example.com`,
      phone: "+91 98450 12345",
      status: "ACTIVE",
    });
  }

  location(name = `E2E yard ${this.stamp}`) {
    return this.create("/storage-locations", {
      name,
      address: "1 Test Street",
      totalCapacity: 5,
    });
  }

  carModel(variant = "Base") {
    return this.create<{ make: string; model: string }>("/car-models", {
      make: `E2E ${this.stamp}`,
      model: "Hatch",
      variant,
      fuelType: "PETROL",
      bodyType: "HATCHBACK",
      transmissionType: "MANUAL",
      gears: 5,
    });
  }

  async car() {
    const number = ++this.cars;
    const model = await this.carModel(`No ${number}`);
    const location = await this.location(`E2E yard ${this.stamp} ${number}`);
    return this.create<{ vinNumber: string }>("/cars", {
      carModelId: model.id,
      storageLocationId: location.id,
      vinNumber: this.vin(number),
      year: 2021,
      purchaseDate: "2026-01-10",
      purchasePrice: 400_000,
      sellingPrice: 475_000,
    });
  }

  /** 17 characters, without the letters a VIN may not have */
  vin(number = 0) {
    return `E2E${this.stamp}${number}`
      .toUpperCase()
      .replace(/[IOQ]/g, "X")
      .padEnd(17, "7");
  }

  /** An employee with one role, for tests that change the account itself */
  async employee(role: string, password: string) {
    const email = `employee.${this.stamp}@example.com`;
    const employee = await this.create("/employees", {
      name: `E2E employee ${this.stamp}`,
      email,
      password,
      position: "Tester",
      status: "ACTIVE",
    });
    const roles = await this.call<Record[] | { content: Record[] }>(
      "GET",
      "/rbac/roles"
    );
    const { id } = (Array.isArray(roles) ? roles : roles.content).find(
      ({ name }) => name === role
    )!;
    await this.call("POST", `/rbac/employees/${employee.id}/roles/${id}`);
    return { ...employee, email };
  }
}

const randomLetters = (count: number) =>
  Array.from({ length: count }, () =>
    String.fromCharCode(97 + Math.floor(Math.random() * 8))
  ).join("");

export async function signIn(page: Page, email: string, password = PASSWORD) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.locator("input[type=password]").fill(password);
  await page.getByRole("button", { name: "Sign In" }).click();
  await page.waitForURL("**/dashboard");
}

type User = keyof typeof DEMO_USERS;

export const test = base.extend<{
  data: TestData;
  /** A signed-in page in a browser window of its own */
  as: (user: User | { email: string; password: string }) => Promise<Page>;
}>({
  data: async ({}, provide) => {
    const data = new TestData();
    await data.signIn();
    await provide(data);
    await data.clean();
  },
  // Needs `data` so that the windows close before the records go
  as: async ({ browser, data: _data }, provide) => {
    const crashes: string[] = [];
    const pages: Page[] = [];
    await provide(async (user) => {
      const page = await (await browser.newContext()).newPage();
      pages.push(page);
      page.on("pageerror", (error) => crashes.push(error.message));
      await (typeof user === "string"
        ? signIn(page, DEMO_USERS[user])
        : signIn(page, user.email, user.password));
      return page;
    });
    await Promise.all(pages.map((page) => page.context().close()));
    expect(crashes, "errors thrown in the page").toEqual([]);
  },
});

export { expect };

export const button = (scope: Page | Locator, name: string) =>
  scope.getByRole("button", { name, exact: true });

/** The dialog or side panel on top */
export const dialog = (page: Page) => page.getByRole("dialog").last();

export const field = (page: Page, name: string) =>
  page.locator(`[name="values.${name}"]`);

/** Opens a picker, searches it and takes the match, which may show another text */
export async function pick(
  page: Page,
  id: string,
  search: string,
  shown = search
) {
  await page.locator(`#${id}`).click();
  const list = page.locator("[data-radix-popper-content-wrapper]");
  await list.locator("input").fill(search);
  await list.getByRole("option").filter({ hasText: shown }).first().click();
  await expect(list).toHaveCount(0);
}

/** Waits for the address of the record just saved and returns its id. */
export async function savedId(page: Page, path: string) {
  await page.waitForURL(new RegExp(`${path}/\\d+$`));
  return Number(page.url().split("/").pop());
}

/** The smallest valid picture */
export const PHOTO = {
  name: "photo.png",
  mimeType: "image/png",
  buffer: Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
    "base64"
  ),
};
