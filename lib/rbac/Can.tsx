"use client";

import type { ReactNode } from "react";
import type { PermissionCode } from "./permissions";
import { useCan } from "./useCan";

interface CanProps {
  /** With a list, any one is enough. */
  permission: PermissionCode | readonly PermissionCode[];
  children: ReactNode;
  fallback?: ReactNode;
}

/** Shows its children only to users who hold the permission. */
export function Can({ permission, children, fallback = null }: CanProps) {
  const can = useCan();
  return <>{can(permission) ? children : fallback}</>;
}
