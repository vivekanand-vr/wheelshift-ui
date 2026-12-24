import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { api, toastApiError, unwrap } from "@/lib/api";
import type { ApiResponse, DtoWith, Page } from "@/types";
import type {
  Channel,
  Delivery,
  EventType,
  Notification,
  Preference,
  PreferenceRequest,
} from "./types";
import { deliveryOf, deliveryRequests } from "./utils";

export type Device = DtoWith<"PushDeviceResponse", "id">;

export const notificationKeys = {
  all: ["notifications"] as const,
  unreadCount: () => [...notificationKeys.all, "unread-count"] as const,
  preferences: () => [...notificationKeys.all, "preferences"] as const,
  devices: () => [...notificationKeys.all, "devices"] as const,
};

const get = async <T>(path: string, params?: object): Promise<T> =>
  unwrap(await api.get<ApiResponse<T>>(`/notifications${path}`, { params }));

/**
 * Unread notifications of the signed-in user, for the bell. The live stream
 * brings news at once; asking every minute covers for it while it is down.
 */
export function useUnreadCount() {
  return useQuery({
    queryKey: notificationKeys.unreadCount(),
    queryFn: () => get<number>("/me/unread-count"),
    refetchInterval: 60_000,
  });
}

/** Newest first */
export const useNotifications = (query: { page: number; size: number }) =>
  useQuery({
    queryKey: [...notificationKeys.all, "list", query],
    queryFn: () => get<Page<Notification>>("/me", query),
    placeholderData: keepPreviousData,
  });

const useRefresh = () => {
  const client = useQueryClient();
  return () => client.invalidateQueries({ queryKey: notificationKeys.all });
};

/** Quiet: opening the record matters more than the mark */
export function useMarkRead() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (id: number) => api.put(`/notifications/${id}/read`),
    onSuccess: refresh,
  });
}

export function useMarkAllRead() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: () => api.put("/notifications/me/read-all"),
    onSuccess: refresh,
    onError: (error) => toastApiError(error, "Could not mark them as read"),
  });
}

export const usePreferences = () =>
  useQuery({
    queryKey: notificationKeys.preferences(),
    queryFn: () => get<Preference[]>("/preferences/me"),
  });

const savePreference = (row: PreferenceRequest) =>
  api.put("/notifications/preferences/me", row);

/** Turns one event on or off for one channel */
export function useSetPreference(preferences: Preference[]) {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (choice: {
      eventType: EventType;
      channel: Channel;
      enabled: boolean;
    }) =>
      savePreference({
        ...deliveryOf(preferences),
        severityThreshold: "INFO",
        ...choice,
      }),
    onSuccess: refresh,
    onError: (error) => toastApiError(error, "Could not save the setting"),
  });
}

export function useSaveDelivery(preferences: Preference[]) {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (delivery: Delivery) =>
      Promise.all(deliveryRequests(preferences, delivery).map(savePreference)),
    onSuccess: () => {
      toast.success("Changes saved");
      return refresh();
    },
    onError: (error) => toastApiError(error, "Could not save the settings"),
  });
}

/** Phones that get push notifications */
export const useDevices = () =>
  useQuery({
    queryKey: notificationKeys.devices(),
    queryFn: () => get<Device[]>("/me/devices"),
  });

export function useRemoveDevice() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (id: number) => api.delete(`/notifications/me/devices/${id}`),
    onSuccess: () => {
      toast.success("Phone removed");
      return refresh();
    },
    onError: (error) => toastApiError(error, "Could not remove the phone"),
  });
}
