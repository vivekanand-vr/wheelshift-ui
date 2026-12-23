"use client";

import { RoleCard } from "./RoleCard";
import type { Role } from "../../types";

interface RolesGridViewProps {
  roles: Role[];
  onViewPermissions: (role: Role) => void;
}

export function RolesGridView({
  roles,
  onViewPermissions,
}: RolesGridViewProps) {
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
      {roles.map((role) => (
        <RoleCard
          key={role.id}
          role={role}
          onViewPermissions={onViewPermissions}
        />
      ))}
    </div>
  );
}
