"use client";

import { useCallback } from "react";
import { useAppSelector } from "@/lib/redux/store";
import { hasPermission, type PermissionCode } from "./permissions";

/** `const can = useCan(); can("cars:write")`. With a list, any one is enough. */
export function useCan() {
  const held = useAppSelector((state) => state.auth.user?.permissions);
  return useCallback(
    (required: PermissionCode | readonly PermissionCode[]) =>
      hasPermission(held, required),
    [held]
  );
}
