import { enumLabel } from "@/lib/format";
import type { AuditCategory, AuditEntry } from "./api";

/** Kinds of records. System lines have none of their own. */
const PATHS: Record<
  Exclude<AuditCategory, "SYSTEM">,
  ((id: number) => string) | undefined
> = {
  CAR: (id) => `/cars/${id}`,
  MOTORCYCLE: (id) => `/motorcycles/${id}`,
  // The line does not say whether it is of a car or a motorcycle
  INSPECTION: undefined,
  STORAGE_LOCATION: (id) => `/locations/${id}`,
  CLIENT: (id) => `/clients/${id}`,
  INQUIRY: (id) => `/leads/${id}`,
  RESERVATION: (id) => `/reservations/${id}`,
  SALE: (id) => `/sales/${id}`,
  FINANCIAL_TRANSACTION: (id) => `/transactions/${id}`,
  TASK: (id) => `/tasks?task=${id}`,
  EMPLOYEE: (id) => `/employees/${id}`,
};

export const CATEGORIES = [
  ...(Object.keys(PATHS) as AuditCategory[]),
  "SYSTEM",
] satisfies AuditCategory[];

export const LEVELS = ["CRITICAL", "HIGH", "REGULAR", "INFO"] as const;

/** What the API writes down, the most common first within each topic */
export const ACTIONS = [
  "CREATE",
  "UPDATE",
  "DELETE",
  "STATUS_CHANGE",
  "MOVE",
  "ASSIGN",
  "UNASSIGN",
  "CONVERT_TO_RESERVATION",
  "CONVERT_TO_SALE",
  "ASSIGN_ROLE",
  "REMOVE_ROLE",
  "GRANT_PERMISSION",
  "REVOKE_PERMISSION",
  "CREATE_DATA_SCOPE",
  "UPDATE_DATA_SCOPE",
  "DELETE_DATA_SCOPE",
  "CREATE_ACL",
  "DELETE_ACL",
  "DELETE_ALL_ACL",
  "PASSWORD_CHANGE",
  "PASSWORD_RESET",
  "PASSWORD_RESET_REQUESTED",
  "PROFILE_UPDATE",
  "LOGOUT_ALL_SESSIONS",
  "LOGIN_LOCKOUT",
  "REFRESH_TOKEN_REUSED",
  "UPLOAD",
  "ARCHIVE",
  "RESTORE",
  "SOFT_DELETE",
  "HARD_DELETE",
] as const;

const ACTION_LABELS: Record<string, string> = {
  CREATE_DATA_SCOPE: "Data limit added",
  UPDATE_DATA_SCOPE: "Data limit changed",
  DELETE_DATA_SCOPE: "Data limit removed",
  CREATE_ACL: "Access shared",
  DELETE_ACL: "Shared access removed",
  DELETE_ALL_ACL: "All shared access removed",
  SOFT_DELETE: "File deleted",
  HARD_DELETE: "File deleted for good",
  REFRESH_TOKEN_REUSED: "Old sign-in reused",
};

export const actionLabel = (action: string) =>
  ACTION_LABELS[action] ?? enumLabel(action);

/** The record a line is about, with its page if it still has one */
export function recordOf({ category, entityId, action }: AuditEntry) {
  if (!category || category === "SYSTEM" || !entityId) return undefined;
  return {
    label: `${enumLabel(category)} #${entityId}`,
    href: action === "DELETE" ? undefined : PATHS[category]?.(entityId),
  };
}
