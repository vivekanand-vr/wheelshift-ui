import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAuth, useEndSession } from "@/features/auth";
import { authApi } from "@/features/auth/api";
import { api, toastApiError, unwrap } from "@/lib/api";
import type { ApiResponse, Employee } from "@/types";

const profileKey = ["employees", "me"] as const;

/** Phone and photo are part of the employee, not of the session. */
export function useMyProfile() {
  const { user } = useAuth();
  const id = user?.employeeId;
  return useQuery({
    queryKey: [...profileKey, id],
    queryFn: async () =>
      unwrap(await api.get<ApiResponse<Employee>>(`/employees/${id}`)),
    enabled: id !== undefined,
    staleTime: 5 * 60_000,
  });
}

/** The API replaces all three, so what is left out gets lost. */
export interface ProfileChanges {
  name: string;
  phone: string | null;
  profileImageId: string | null;
}

export function useSaveProfile() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (profile: ProfileChanges) =>
      api.put("/auth/me/profile", profile),
    onSuccess: async () => {
      toast.success("Profile saved");
      await Promise.all([
        client.invalidateQueries({ queryKey: profileKey }),
        // The name in the header comes from the session
        client.invalidateQueries({ queryKey: ["auth"] }),
      ]);
    },
  });
}

export function useSignOutEverywhere() {
  const endSession = useEndSession();
  return useMutation({
    mutationFn: authApi.logoutAll,
    onSuccess: () => {
      endSession();
      toast.success("Signed out of all devices");
    },
    onError: (error) => toastApiError(error, "Could not sign out"),
  });
}
