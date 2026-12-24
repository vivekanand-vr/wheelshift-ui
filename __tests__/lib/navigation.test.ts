import {
  canOpen,
  getNavigation,
  isShareable,
} from "@/lib/constants/navigation";
import type { PermissionCode } from "@/lib/rbac";

const inspector: PermissionCode[] = [
  "cars:read",
  "inspections:read",
  "tasks:read",
];

describe("navigation", () => {
  it("shows only what the permissions allow and drops empty groups", () => {
    const groups = getNavigation(inspector);
    expect(groups.map((group) => group.title)).toEqual([
      undefined,
      "Inventory",
      "Work",
    ]);
    expect(groups[1].items.map((item) => item.title)).toEqual([
      "Cars",
      "Inspections",
    ]);
  });

  it("guards pages and their sub-pages", () => {
    expect(canOpen("/cars/12/edit", inspector)).toBe(true);
    expect(canOpen("/clients/3", inspector)).toBe(false);
    expect(canOpen("/access-control", inspector)).toBe(false);
    expect(canOpen("/employees/3", ["rbac:read"])).toBe(false);
  });

  it("leaves records that can be shared to the API", () => {
    for (const path of ["/clients/3", "/leads/12", "/cars/7/edit"])
      expect(isShareable(path)).toBe(true);
    // Lists, new records and other modules are never shared
    for (const path of [
      "/clients",
      "/sales/new",
      "/motorcycles/3",
      "/employees/3",
      "/clients/3/other",
    ])
      expect(isShareable(path)).toBe(false);
  });

  it("leaves pages without a permission open to every user", () => {
    expect(canOpen("/dashboard", [])).toBe(true);
    expect(canOpen("/profile", undefined)).toBe(true);
  });
});
