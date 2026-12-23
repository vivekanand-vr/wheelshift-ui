import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { partiesOf } from "@/features/vehicles/utils";
import { useRefreshDeals } from "@/hooks/useRefreshDeals";
import { api, toastApiError, unwrap } from "@/lib/api";
import type { ApiResponse, DtoWith, Page } from "@/types";
import { periodOf } from "./utils";

export type Sale = DtoWith<
  "SaleResponse",
  "id" | "clientId" | "employeeId" | "saleDate"
>;
type LedgerRow = DtoWith<"FinancialTransactionResponse", "id">;

export const saleKeys = {
  all: ["sales"] as const,
  detail: (id: number) => [...saleKeys.all, "detail", id] as const,
};

const get = async <T>(path: string, params?: object): Promise<T> =>
  unwrap(await api.get<ApiResponse<T>>(path, { params }));

export interface SaleQuery {
  page: number;
  size: number;
  sort?: string;
  employeeId?: string;
  startDate?: string;
  endDate?: string;
}

/** The API filters by seller or by date, not both. */
export function salesRequest({
  employeeId,
  startDate,
  endDate,
  ...paging
}: SaleQuery) {
  if (employeeId)
    return { path: `/sales/employee/${employeeId}`, params: paging };
  const period = periodOf(startDate, endDate);
  return period
    ? { path: "/sales/date-range", params: { ...paging, ...period } }
    : { path: "/sales", params: paging };
}

export const useSales = (query: SaleQuery) =>
  useQuery({
    queryKey: [...saleKeys.all, "list", query],
    queryFn: () => {
      const { path, params } = salesRequest(query);
      return get<Page<Sale>>(path, params);
    },
    placeholderData: keepPreviousData,
  });

/** Revenue and commission; without a period, of the last 12 months */
export const useSalesTotals = (
  period: ReturnType<typeof periodOf>,
  enabled: boolean
) =>
  useQuery({
    queryKey: [...saleKeys.all, "totals", period],
    queryFn: async () => {
      const [revenue, commission] = await Promise.all([
        get<number>("/sales/revenue/total", period),
        get<number>("/sales/commission/total", period),
      ]);
      return { revenue, commission };
    },
    placeholderData: keepPreviousData,
    enabled,
  });

export const useSale = (id: number) =>
  useQuery({
    queryKey: saleKeys.detail(id),
    queryFn: () => get<Sale>(`/sales/${id}`),
  });

/** The row of the ledger that the sale created */
export const useSaleLedger = (id: number, enabled: boolean) =>
  useQuery({
    queryKey: [...saleKeys.detail(id), "ledger"],
    queryFn: () => get<Page<LedgerRow>>(`/financial-transactions/sale/${id}`),
    enabled,
  });

/** The sale that completed a reservation, which does not name it */
export function useSaleOf(
  reservation:
    | { clientId: number; carId?: number; motorcycleId?: number }
    | undefined,
  enabled: boolean
) {
  const { data } = useQuery({
    queryKey: [...saleKeys.all, "client", reservation?.clientId],
    queryFn: () =>
      get<Page<Sale>>(`/sales/client/${reservation?.clientId}`, { size: 100 }),
    enabled: enabled && !!reservation,
  });
  return data?.content.find(
    ({ carId, motorcycleId }) =>
      carId === reservation?.carId && motorcycleId === reservation?.motorcycleId
  );
}

/** Records a sale, or completes the reservation with the given id. */
export function useCreateSale(reservationId?: number) {
  const refresh = useRefreshDeals();
  return useMutation({
    mutationFn: async (body: Record<string, unknown>) =>
      unwrap(
        await api.post<ApiResponse<Sale>>(
          reservationId
            ? `/reservations/${reservationId}/convert-to-sale`
            : "/sales",
          body
        )
      ),
    onSuccess: () => {
      toast.success("Sale recorded");
      return refresh();
    },
  });
}

/** Saves the given fields; the others stay as they are. */
export function useUpdateSale(sale: Sale) {
  const refresh = useRefreshDeals();
  const { id, employeeId, saleDate, salePrice } = sale;
  return useMutation({
    mutationFn: (changes: Record<string, unknown>) =>
      api.put(`/sales/${id}`, {
        ...partiesOf(sale),
        employeeId,
        saleDate,
        salePrice,
        ...changes,
      }),
    onSuccess: () => {
      toast.success("Changes saved");
      return refresh();
    },
  });
}

export function useDeleteSale(id: number) {
  const refresh = useRefreshDeals();
  return useMutation({
    mutationFn: () => api.delete(`/sales/${id}`),
    onSuccess: () => {
      toast.success("Sale deleted");
      // The page still shows it for a moment, and it is gone
      return refresh(saleKeys.detail(id));
    },
    onError: (error) => toastApiError(error, "Could not delete the sale"),
  });
}
