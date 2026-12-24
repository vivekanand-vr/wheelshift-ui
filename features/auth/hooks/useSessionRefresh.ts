"use client";

import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAppDispatch, useAppSelector } from "@/lib/redux/store";
import { authQueries } from "../api/queries";
import { setUser } from "../store";

/**
 * Reloads the stored user from `/auth/me`, so changed roles and permissions
 * reach the menu without signing in again.
 */
export function useSessionRefresh(): void {
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const { data } = useQuery({
    ...authQueries.checkAuth(),
    enabled: isAuthenticated,
  });

  useEffect(() => {
    if (data) dispatch(setUser(data));
  }, [data, dispatch]);
}
