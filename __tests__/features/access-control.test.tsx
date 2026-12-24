import { fireEvent, render, screen } from "@testing-library/react";
import { ConfirmationDialog } from "@/components/common";
import type { DataLimit, Permission } from "@/features/access-control/api";
import {
  accessLock,
  accountLock,
  checkConfirmation,
  groupPermissions,
  limitText,
  mayGrant,
  maySetRole,
  mayShareWithRole,
  type Viewer,
} from "@/features/access-control/rules";
import { employeeActions } from "@/features/employees/utils";

const admin: Viewer = {
  employeeId: 1,
  roles: ["ADMIN"],
  permissions: ["clients:read", "rbac:read"],
};
const superAdmin: Viewer = { employeeId: 100, roles: ["SUPER_ADMIN"] };

describe("who may change whose access", () => {
  it("locks one's own access, even for a super admin", () => {
    expect(accessLock(admin, { id: 1, roles: ["ADMIN"] })).toMatch(/your own/);
    expect(accessLock(superAdmin, { id: 100, roles: [] })).toMatch(/your own/);
    expect(accessLock(admin, { id: 2, roles: ["SALES"] })).toBeUndefined();
  });

  it("leaves super admins to super admins", () => {
    const target = { id: 101, roles: ["SUPER_ADMIN" as const] };
    expect(accessLock(admin, target)).toMatch(/super admin/);
    expect(accountLock(admin, target)).toMatch(/super admin/);
    expect(accessLock(superAdmin, target)).toBeUndefined();
    expect(accountLock(superAdmin, target)).toBeUndefined();
  });

  it("limits which roles and permissions an admin can hand out", () => {
    expect(maySetRole(admin, "SALES")).toBe(true);
    expect(maySetRole(admin, "ADMIN")).toBe(false);
    expect(maySetRole(superAdmin, "ADMIN")).toBe(true);

    expect(mayGrant(admin, "clients:read")).toBe(true);
    expect(mayGrant(admin, "clients:delete")).toBe(false); // not held
    expect(mayGrant(admin, "rbac:read")).toBe(false); // held, but never passed on
    expect(mayGrant(superAdmin, "rbac:read")).toBe(true);

    expect(mayShareWithRole(admin, "INSPECTOR")).toBe(true);
    expect(mayShareWithRole(admin, "ADMIN")).toBe(false);
  });

  it("offers only the account actions that the API accepts", () => {
    const situation = {
      isMe: false,
      isLocked: false,
      status: "ACTIVE" as const,
      can: () => true,
    };
    expect(employeeActions(situation)).toEqual([
      "EDIT",
      "RESET_PASSWORD",
      "CHANGE_STATUS:INACTIVE",
      "CHANGE_STATUS:SUSPENDED",
      "DELETE",
    ]);
    expect(employeeActions({ ...situation, isMe: true })).toEqual(["EDIT"]);
    expect(employeeActions({ ...situation, isLocked: true })).toEqual([]);
    expect(employeeActions({ ...situation, can: () => false })).toEqual([]);
  });
});

describe("permissions and limits in words", () => {
  const permission = (name: string, group: string, description: string) =>
    ({ id: 1, name, group, description }) as Permission;
  const all = [
    permission("cars:read", "Vehicles", "View cars"),
    permission("sales:read", "Sales", "View sales"),
    permission("cars:write", "Vehicles", "Create and update cars"),
  ];

  it("groups permissions and searches name, group and description", () => {
    const titles = (text?: string) =>
      groupPermissions(all, text).map(
        ({ title, items }) => `${title} ${items.length}`
      );
    expect(titles()).toEqual(["Vehicles 2", "Sales 1"]);
    expect(titles("view CARS")).toEqual(["Vehicles 1"]);
    expect(titles("nothing")).toEqual([]);
  });

  it("says what a limit does", () => {
    const text = (limit: Partial<DataLimit>, place?: string) =>
      limitText({ id: 1, effect: "INCLUDE", ...limit } as DataLimit, place);
    const location = { scopeType: "LOCATION", scopeValue: "3" } as const;
    expect(text(location, "East yard")).toBe("Only vehicles at East yard");
    expect(text(location)).toBe("Only vehicles at location 3");
    expect(text({ ...location, effect: "EXCLUDE" }, "East yard")).toBe(
      "No vehicles at East yard"
    );
    expect(text({ scopeType: "ASSIGNMENT", scopeValue: "OWN" })).toBe(
      "Only their own records"
    );
  });
});

describe("typed confirmation", () => {
  it("accepts the name in any case, and nothing else", () => {
    expect(checkConfirmation("Asha Rao", " asha rao ")).toEqual({});
    expect(checkConfirmation("Asha Rao", "Asha")).toHaveProperty([
      "values.confirm",
    ]);
  });

  it("holds the button back until the text is typed", () => {
    const onConfirm = jest.fn();
    render(
      <ConfirmationDialog
        open
        onClose={jest.fn()}
        onConfirm={onConfirm}
        confirmText="Remove role"
        typed="Asha Rao"
      />
    );
    const button = screen.getByRole("button", { name: "Remove role" });
    const input = screen.getByLabelText(/to confirm/);
    expect(button).toBeDisabled();
    fireEvent.submit(input);
    expect(onConfirm).not.toHaveBeenCalled();

    fireEvent.change(input, { target: { value: "Asha Rao" } });
    fireEvent.click(button);
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});
