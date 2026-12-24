import type { PermissionCode } from "@/lib/rbac";
import type { EmployeeStatus } from "./api";

const STATUSES: EmployeeStatus[] = ["ACTIVE", "INACTIVE", "SUSPENDED"];

interface Situation {
  /** The user looks at their own account */
  isMe: boolean;
  /** Only a super admin may change it, and the user is none */
  isLocked: boolean;
  status?: EmployeeStatus;
  can: (permission: PermissionCode) => boolean;
}

/** As `allowedActions` of other records, which the API does not send here */
export function employeeActions({
  isMe,
  isLocked,
  status,
  can,
}: Situation): string[] {
  if (isLocked) return [];
  const mayWrite = can("employees:write");
  return [
    ...(mayWrite ? ["EDIT"] : []),
    // One's own password needs the current one, on the profile
    ...(mayWrite && !isMe
      ? [
          "RESET_PASSWORD",
          ...STATUSES.filter((next) => next !== status).map(
            (next) => `CHANGE_STATUS:${next}`
          ),
        ]
      : []),
    ...(can("employees:delete") && !isMe ? ["DELETE"] : []),
  ];
}
