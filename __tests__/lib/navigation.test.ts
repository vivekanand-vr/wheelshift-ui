import { canOpen, getNavigation } from "@/lib/constants/navigation";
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

  it("guards pages, their sub-pages and nested menu items", () => {
    expect(canOpen("/cars/12/edit", inspector)).toBe(true);
    expect(canOpen("/clients/3", inspector)).toBe(false);
    expect(canOpen("/access-control/roles", inspector)).toBe(false);
    // Both the section and the page itself must allow it
    expect(canOpen("/access-control/employees", ["rbac:read"])).toBe(false);
  });

  it("leaves pages without a permission open to every user", () => {
    expect(canOpen("/dashboard", [])).toBe(true);
    expect(canOpen("/profile", undefined)).toBe(true);
  });
});
