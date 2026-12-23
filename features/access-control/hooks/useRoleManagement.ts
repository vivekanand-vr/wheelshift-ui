"use client";

/**
 * Role Management Hook
 * Roles are read-only: the API lists them but does not change them
 */

import { useState } from "react";
import { useRoles } from "../api";
import type { Role } from "../types";

export function useRoleManagement() {
  const [search, setSearch] = useState("");
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);

  const {
    data: roles = [],
    isLoading: rolesLoading,
    error: rolesError,
  } = useRoles();

  // Filter roles based on search
  const filteredRoles = roles.filter(
    (role) =>
      role.name.toLowerCase().includes(search.toLowerCase()) ||
      role.description?.toLowerCase().includes(search.toLowerCase())
  );

  return {
    // State
    search,
    selectedRole,
    roles,
    filteredRoles,
    rolesLoading,
    rolesError,

    // Actions
    setSearch,
    setSelectedRole,
  };
}
