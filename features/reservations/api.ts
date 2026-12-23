import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { partiesOf, summaryKind } from "@/features/vehicles/utils";
import { useRefreshDeals } from "@/hooks/useRefreshDeals";
import { api, toastApiError, unwrap } from "@/lib/api";
import type { VehicleKind } from "@/lib/constants/vehicles";
import type { ApiResponse, DtoWith, Page } from "@/types";
import { EXPIRING_DAYS, type ReservationView } from "./utils";

export type Reservation = DtoWith<
  "ReservationResponse",
  "id" | "clientId" | "reservationDate" | "expiryDate"
>;

export const reservationKeys = {
  all: ["reservations"] as const,
  detail: (id: number) => [...reservationKeys.all, "detail", id] as const,
};

const PATHS: Record<ReservationView, string> = {
  active: "/reservations/active",
  expiring: `/reservations/expiring?days=${EXPIRING_DAYS}`,
  completed: "/reservations/status/FULFILLED",
  expired: "/reservations/status/EXPIRED",
  cancelled: "/reservations/status/CANCELLED",
};

interface Paging {
  page: number;
  size: number;
  sort?: string;
}

/** Reservations expire on the server, so they reload with the window. */
export const useReservations = (
  view: ReservationView,
  paging: Paging,
  enabled = true
) =>
  useQuery({
    queryKey: [...reservationKeys.all, "list", view, paging],
    queryFn: async () =>
      unwrap(
        await api.get<ApiResponse<Page<Reservation>>>(PATHS[view], {
          params: paging,
        })
      ),
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: true,
    enabled,
  });

export const useReservation = (id: number) =>
  useQuery({
    queryKey: reservationKeys.detail(id),
    queryFn: async () =>
      unwrap(await api.get<ApiResponse<Reservation>>(`/reservations/${id}`)),
    refetchOnWindowFocus: true,
  });

const NEWEST = { page: 0, size: 100 };

/** The reservation that holds a vehicle. The API has no filter for it. */
export function useHoldingReservation(
  kind: VehicleKind,
  vehicleId: number | undefined,
  enabled: boolean
) {
  const { data } = useReservations("active", NEWEST, enabled);
  return enabled
    ? data?.content.find(
        ({ vehicle }) =>
          vehicle?.id === vehicleId && summaryKind(vehicle) === kind
      )
    : undefined;
}

export function useCreateReservation() {
  const refresh = useRefreshDeals();
  return useMutation({
    mutationFn: async (body: Record<string, unknown>) =>
      unwrap(
        await api.post<ApiResponse<Reservation>>("/reservations", {
          ...body,
          reservationDate: new Date().toISOString(),
        })
      ),
    onSuccess: () => {
      toast.success("Vehicle reserved");
      return refresh();
    },
  });
}

export function useConvertLead(leadId: number) {
  const refresh = useRefreshDeals();
  return useMutation({
    mutationFn: async (body: Record<string, unknown>) =>
      unwrap(
        await api.post<ApiResponse<Reservation>>(
          `/inquiries/${leadId}/convert-to-reservation`,
          body
        )
      ),
    onSuccess: () => {
      toast.success("Vehicle reserved");
      return refresh();
    },
  });
}

/** Saves the given fields; the others stay as they are. */
export function useUpdateReservation(reservation: Reservation) {
  const refresh = useRefreshDeals();
  const { id, reservationDate, expiryDate } = reservation;
  return useMutation({
    mutationFn: (changes: Record<string, unknown>) =>
      api.put(`/reservations/${id}`, {
        ...partiesOf(reservation),
        reservationDate,
        expiryDate,
        ...changes,
      }),
    onSuccess: () => {
      toast.success("Changes saved");
      return refresh();
    },
  });
}

export function useSetDepositPaid(id: number) {
  const refresh = useRefreshDeals();
  return useMutation({
    mutationFn: (depositPaid: boolean) =>
      api.put(`/reservations/${id}/deposit-status`, { depositPaid }),
    onSuccess: (_, isPaid) => {
      toast.success(isPaid ? "Deposit marked paid" : "Deposit marked unpaid");
      return refresh();
    },
    onError: (error) => toastApiError(error, "Could not change the deposit"),
  });
}

export function useCancelReservation(id: number) {
  const refresh = useRefreshDeals();
  return useMutation({
    mutationFn: () => api.post(`/reservations/${id}/cancel`),
    onSuccess: () => {
      toast.success("Reservation cancelled");
      return refresh();
    },
    onError: (error) => {
      toastApiError(error, "Could not cancel the reservation");
      return refresh(); // it may have expired or been sold meanwhile
    },
  });
}
