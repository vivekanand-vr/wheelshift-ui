/**
 * Access Control Feature Types
 * Matches backend RBAC entities
 */

// Re-export API error type from global types
export type { ApiErrorResponse } from "@/types";
import type { Dto, DtoWith } from "@/types";

type Acl = Dto<"ResourceACLResponse">;
type Scope = Dto<"DataScopeResponse">;

export type RoleType = NonNullable<Dto<"RoleResponse">["name"]>;

/** Resources that support access control entries */
export type ResourceType = NonNullable<Acl["resourceType"]>;
export type AccessLevel = NonNullable<Acl["access"]>;
export type SubjectType = NonNullable<Acl["subjectType"]>;
export type ScopeType = NonNullable<Scope["scopeType"]>;
export type ScopeEffect = NonNullable<Scope["effect"]>;

export type Permission = DtoWith<
  "PermissionResponse",
  "id" | "resource" | "action" | "name"
>;

export type Role = Omit<
  DtoWith<"RoleResponse", "id" | "name">,
  "permissions"
> & { permissions: Permission[] };

export type EmployeeDataScope = DtoWith<
  "DataScopeResponse",
  "id" | "employeeId" | "scopeType" | "scopeValue" | "effect"
>;

export type ResourceACL = DtoWith<
  "ResourceACLResponse",
  "id" | "resourceType" | "resourceId" | "subjectType" | "subjectId" | "access"
>;

export interface EmployeeRole {
  employeeId: number;
  roleIds: number[];
}

// Request/Response DTOs
export type RoleResponse = Role;

export type PermissionResponse = Permission;

// Export alias for DataScope
export type DataScope = EmployeeDataScope;

// Request types for data scopes
export interface CreateDataScopeInput {
  scopeType: ScopeType;
  scopeValue: string;
  effect: ScopeEffect;
  description?: string;
}

export interface UpdateDataScopeInput {
  effect?: ScopeEffect;
  description?: string;
}

export interface DataScopeRequest {
  employeeId?: number;
  scopeType: ScopeType;
  scopeValue: string;
  effect: ScopeEffect;
  description?: string;
}

export type DataScopeResponse = EmployeeDataScope;

/**
 * Request body for creating an ACL entry.
 * Note: resourceType and resourceId are path parameters, not in the request body.
 */
export interface ResourceACLRequest {
  subjectType: SubjectType;
  subjectId: number;
  access: AccessLevel;
  reason?: string; // Optional reason for granting access
}

export type ResourceACLResponse = ResourceACL;

export type EmployeePermission = DtoWith<
  "EmployeePermissionResponse",
  "id" | "employeeId" | "permissionId"
>;

export interface EmployeePermissionRequest {
  permissionId: number;
  reason?: string;
}

export type EmployeePermissionResponse = EmployeePermission;

// UI-specific types
export interface RoleWithStats extends Role {
  employeeCount?: number;
  permissionCount: number;
}

export interface PermissionGroup {
  resource: string;
  permissions: Permission[];
}

export type AccessControlTab =
  | "roles"
  | "permissions"
  | "employees"
  | "data-scopes"
  | "acls";

export interface AccessControlFilters {
  search: string;
  roleType?: RoleType | "all";
  resourceType?: string | "all";
}
