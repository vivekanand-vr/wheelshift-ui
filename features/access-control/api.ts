import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api, toastApiError, unwrap } from "@/lib/api";
import { enumLabel } from "@/lib/format";
import type { ApiResponse, Dto, DtoWith, Employee } from "@/types";

export type Permission = DtoWith<"PermissionResponse", "id" | "name">;
export type Role = Omit<
  DtoWith<"RoleResponse", "id" | "name">,
  "permissions"
> & { permissions?: Permission[] };
export type RoleName = Role["name"];
/** A permission somebody has besides those of their roles */
export type Grant = DtoWith<
  "EmployeePermissionResponse",
  "id" | "permissionName"
>;
export type DataLimit = DtoWith<
  "DataScopeResponse",
  "id" | "scopeType" | "scopeValue" | "effect"
>;
export type Share = DtoWith<
  "ResourceACLResponse",
  "id" | "subjectType" | "subjectId" | "access"
>;
export type SharedRecord = NonNullable<Share["resourceType"]>;

const accessKeys = {
  all: ["access"] as const,
  roles: ["access", "roles"] as const,
  permissions: ["access", "permissions"] as const,
  employee: (id: number) => ["access", "employee", id] as const,
  shares: (type: SharedRecord, id: number) =>
    ["access", "shares", type, id] as const,
};

const get = async <T>(path: string): Promise<T> =>
  unwrap(await api.get<ApiResponse<T>>(path));

/** The six roles with their permissions. They change only with the backend. */
export const useRoles = () =>
  useQuery({
    queryKey: accessKeys.roles,
    queryFn: () => get<Role[]>("/rbac/roles"),
    staleTime: Infinity,
  });

/** Every permission there is */
export const usePermissions = () =>
  useQuery({
    queryKey: accessKeys.permissions,
    queryFn: () => get<Permission[]>("/rbac/permissions"),
    staleTime: Infinity,
  });

/** What the employee may do, by role or by extra permission */
export const useEffectivePermissions = (employeeId: number) =>
  useQuery({
    queryKey: [...accessKeys.employee(employeeId), "effective"],
    queryFn: () =>
      get<Permission[]>(`/rbac/permissions/employee/${employeeId}`),
  });

export const useGrants = (employeeId: number) =>
  useQuery({
    queryKey: [...accessKeys.employee(employeeId), "grants"],
    queryFn: () =>
      get<Grant[]>(`/rbac/employee-permissions/employees/${employeeId}`),
  });

export const useDataLimits = (employeeId: number) =>
  useQuery({
    queryKey: [...accessKeys.employee(employeeId), "limits"],
    queryFn: async () => {
      const limits = await get<DataLimit[]>(
        `/rbac/employees/${employeeId}/scopes`
      );
      return limits.sort((a, b) => a.id - b.id); // the API has no fixed order
    },
  });

/** Pickers show the role of each employee, and the audit log every change. */
function useRefreshAccess(employeeId: number) {
  const client = useQueryClient();
  return () =>
    Promise.all(
      [
        accessKeys.employee(employeeId),
        ["employees"],
        ["picker", "employees"],
        ["audit-log"],
      ].map((queryKey) => client.invalidateQueries({ queryKey }))
    );
}

export function useSetRole(employee: Employee) {
  const refresh = useRefreshAccess(employee.id);
  return useMutation({
    mutationFn: ({ role, assign }: { role: Role; assign: boolean }) => {
      const path = `/rbac/employees/${employee.id}/roles/${role.id}`;
      return assign ? api.post(path) : api.delete(path);
    },
    onSuccess: (_, { role, assign }) => {
      toast.success(
        `${enumLabel(role.name)} role ${assign ? "added" : "removed"}`
      );
      return refresh();
    },
    onError: (error) => toastApiError(error, "Could not change the role"),
  });
}

export function useAddGrant(employeeId: number) {
  const refresh = useRefreshAccess(employeeId);
  return useMutation({
    mutationFn: (body: Dto<"EmployeePermissionRequest">) =>
      api.post(`/rbac/employee-permissions/employees/${employeeId}`, body),
    onSuccess: () => {
      toast.success("Permission added");
      return refresh();
    },
  });
}

export function useRemoveGrant(employeeId: number) {
  const refresh = useRefreshAccess(employeeId);
  return useMutation({
    mutationFn: (permission: string) =>
      api.delete(
        `/rbac/employee-permissions/employees/${employeeId}/permissions/${permission}`
      ),
    onSuccess: () => {
      toast.success("Permission removed");
      return refresh();
    },
    onError: (error) => toastApiError(error, "Could not remove it"),
  });
}

/** Adds a limit, or changes the one with the given id. */
export function useSaveDataLimit(employeeId: number, limitId?: number) {
  const refresh = useRefreshAccess(employeeId);
  return useMutation({
    mutationFn: (body: Dto<"DataScopeRequest">) =>
      limitId
        ? api.put(`/rbac/employees/scopes/${limitId}`, body)
        : api.post(`/rbac/employees/${employeeId}/scopes`, body),
    onSuccess: () => {
      toast.success(limitId ? "Limit saved" : "Limit added");
      return refresh();
    },
  });
}

export function useRemoveDataLimit(employeeId: number) {
  const refresh = useRefreshAccess(employeeId);
  return useMutation({
    mutationFn: (limitId: number) =>
      api.delete(`/rbac/employees/scopes/${limitId}`),
    onSuccess: () => {
      toast.success("Limit removed");
      return refresh();
    },
    onError: (error) => toastApiError(error, "Could not remove the limit"),
  });
}

/** Who may open one record although their role does not allow it */
export const useShares = (type: SharedRecord, id: number) =>
  useQuery({
    queryKey: accessKeys.shares(type, id),
    queryFn: () => get<Share[]>(`/rbac/acl/${type}/${id}`),
  });

export function useShareRecord(type: SharedRecord, id: number) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: Dto<"ResourceACLRequest">) =>
      api.post(`/rbac/acl/${type}/${id}`, body),
    onSuccess: () => {
      toast.success("Access shared");
      return client.invalidateQueries({
        queryKey: accessKeys.shares(type, id),
      });
    },
  });
}

/** Ends one share, or all of the record without an id. */
export function useStopSharing(type: SharedRecord, id: number) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (shareId?: number) =>
      api.delete(shareId ? `/rbac/acl/${shareId}` : `/rbac/acl/${type}/${id}`),
    onSuccess: () => {
      toast.success("Access removed");
      return client.invalidateQueries({
        queryKey: accessKeys.shares(type, id),
      });
    },
    onError: (error) => toastApiError(error, "Could not remove the access"),
  });
}
