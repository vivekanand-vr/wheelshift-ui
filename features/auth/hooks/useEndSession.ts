"use client";

import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { removeAccessToken } from "@/lib/api";
import { useAppDispatch } from "@/lib/redux/store";
import { setUser } from "../store";

/** Forgets the user on this device and shows the login page. */
export function useEndSession() {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const router = useRouter();

  return useCallback(() => {
    removeAccessToken();
    dispatch(setUser(null));
    queryClient.clear();
    localStorage.removeItem("persist:root");
    router.push("/login");
  }, [dispatch, queryClient, router]);
}
