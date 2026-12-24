import type { FieldDef } from "@/lib/fields";
import { enumLabel } from "@/lib/format";
import type { Employee } from "@/types";
import type { DataLimit, Permission, Role, RoleName } from "./api";

/** The user who looks at the page, as `useAuth` knows them */
export interface Viewer {
  employeeId?: number;
  roles?: readonly string[];
  permissions?: readonly string[];
}

type Holder = Pick<Employee, "id" | "roles">;

const isSuperAdmin = ({ roles }: Pick<Viewer, "roles">) =>
  !!roles?.includes("SUPER_ADMIN");

/*
 * The API enforces all of these. They are repeated here so that the page can
 * say why something is off, instead of failing after the click.
 */

/** Why the account cannot be changed, or undefined */
export const accountLock = (viewer: Viewer, employee: Holder) =>
  isSuperAdmin(employee) && !isSuperAdmin(viewer)
    ? "Only a super admin can change the account of a super admin."
    : undefined;

/** Why roles, extra permissions and data access cannot be changed */
export function accessLock(viewer: Viewer, employee: Holder) {
  if (viewer.employeeId === employee.id)
    return "You cannot change your own access. Ask another administrator.";
  if (isSuperAdmin(employee) && !isSuperAdmin(viewer))
    return "Only a super admin can change the access of a super admin.";
}

/** Whether the user may give this role to somebody, or take it away */
export const maySetRole = (viewer: Viewer, role: RoleName) =>
  isSuperAdmin(viewer) || (role !== "SUPER_ADMIN" && role !== "ADMIN");

/** People pass on only what they hold; administration only super admins. */
export const mayGrant = (viewer: Viewer, permission: string) =>
  isSuperAdmin(viewer) ||
  (!permission.startsWith("rbac:") &&
    !!viewer.permissions?.includes(permission));

/** Whether a record can be shared with everybody who has this role */
export const mayShareWithRole = (viewer: Viewer, role: string) =>
  isSuperAdmin(viewer) ||
  (role !== "SUPER_ADMIN" && !viewer.roles?.includes(role));

/** Permissions under the headings of the API, in its order */
export function groupPermissions(
  permissions: readonly Permission[],
  text = ""
) {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  const groups = new Map<string, Permission[]>();
  for (const permission of permissions) {
    const { group = "Other", name, description = "" } = permission;
    const all = `${group} ${name} ${description}`.toLowerCase();
    if (!words.every((word) => all.includes(word))) continue;
    groups.set(group, [...(groups.get(group) ?? []), permission]);
  }
  return [...groups].map(([title, items]) => ({ title, items }));
}

/** The permission codes of each role, for quick look-ups */
export const permissionsByRole = (roles: readonly Role[]) =>
  roles.map((role) => ({
    role,
    held: new Set(role.permissions?.map(({ name }) => name)),
  }));

/** A limit in words. `place` is the name of the location, once known. */
export function limitText(
  { scopeType, scopeValue, effect }: DataLimit,
  place = `location ${scopeValue}`
) {
  const only = effect === "INCLUDE";
  switch (scopeType) {
    case "LOCATION":
      return only ? `Only vehicles at ${place}` : `No vehicles at ${place}`;
    case "DEPARTMENT":
      return only
        ? `Only records of the ${scopeValue} department`
        : `No records of the ${scopeValue} department`;
    default:
      return only ? "Only their own records" : "No records of their own";
  }
}

/** Last field of a change with wide effect: the name has to be typed */
export const confirmField = (name: string): FieldDef => ({
  name: "confirm",
  label: `Type "${name}" to confirm`,
  type: "text",
});

export const isConfirmed = (name: string, text: string) =>
  text.trim().toLowerCase() === name.trim().toLowerCase();

export const checkConfirmation = (
  name: string,
  text = ""
): Record<string, string> =>
  isConfirmed(name, text)
    ? {}
    : { "values.confirm": `Type "${name}" to confirm` };

export const roleNames = (roles?: readonly string[]) =>
  roles?.length ? roles.map(enumLabel).join(", ") : "No role";
