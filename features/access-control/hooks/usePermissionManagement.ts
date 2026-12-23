"use client";

/**
 * Permission Management Hook
 * Permissions are read-only: the API lists them but does not change them
 */

import { useState } from "react";
import { usePermissions } from "../api";
import { groupPermissionsByResource } from "../utils";

export function usePermissionManagement() {
  const [search, setSearch] = useState("");

  const {
    data: permissions = [],
    isLoading: permissionsLoading,
    error: permissionsError,
  } = usePermissions();

  // Filter permissions based on search
  const filteredPermissions = permissions.filter(
    (permission) =>
      permission.name.toLowerCase().includes(search.toLowerCase()) ||
      permission.description?.toLowerCase().includes(search.toLowerCase())
  );

  return {
    // State
    search,
    permissions,
    filteredPermissions,
    groupedPermissions: groupPermissionsByResource(filteredPermissions),
    permissionsLoading,
    permissionsError,

    // Actions
    setSearch,
  };
}
