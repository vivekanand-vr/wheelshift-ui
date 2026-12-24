import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { useRefreshDeals } from "@/hooks/useRefreshDeals";
import { api, toastApiError, unwrap } from "@/lib/api";
import type { ApiResponse, Dto, DtoWith, Page } from "@/types";
import { summaryPeriod, type Period } from "./utils";

export type Transaction = DtoWith<
  "FinancialTransactionResponse",
  "id" | "transactionType" | "amount" | "transactionDate"
>;

export const transactionKeys = {
  all: ["transactions"] as const,
  detail: (id: number) => [...transactionKeys.all, "detail", id] as const,
};

const get = async <T>(path: string, params?: object): Promise<T> =>
  unwrap(await api.get<ApiResponse<T>>(path, { params }));

export interface TransactionQuery extends Period {
  page: number;
  size: number;
  sort?: string;
  transactionType?: string;
  paymentMethod?: string;
}

/** Latest first, unless sorted otherwise */
export const useTransactions = (query: TransactionQuery) =>
  useQuery({
    queryKey: [...transactionKeys.all, "list", query],
    queryFn: () =>
      get<Page<Transaction>>("/financial-transactions/search", query),
    placeholderData: keepPreviousData,
  });

/** Totals of a period; the API does not narrow them by type or method. */
export const useTransactionSummary = (period: Period) =>
  useQuery({
    queryKey: [...transactionKeys.all, "summary", summaryPeriod(period)],
    queryFn: () =>
      get<Dto<"FinancialSummaryResponse">>(
        "/financial-transactions/summary",
        summaryPeriod(period)
      ),
    placeholderData: keepPreviousData,
  });

export const useTransaction = (id: number) =>
  useQuery({
    queryKey: transactionKeys.detail(id),
    queryFn: () => get<Transaction>(`/financial-transactions/${id}`),
  });

/** Creates a transaction, or updates the one with the given id. */
export function useSaveTransaction(id?: number) {
  // Dashboards, vehicles and sales show the ledger too
  const refresh = useRefreshDeals();
  return useMutation({
    mutationFn: async (body: Record<string, unknown>) =>
      unwrap(
        id
          ? await api.put<ApiResponse<Transaction>>(
              `/financial-transactions/${id}`,
              body
            )
          : await api.post<ApiResponse<Transaction>>(
              "/financial-transactions",
              body
            )
      ),
    onSuccess: () => {
      toast.success(id ? "Changes saved" : "Transaction added");
      return refresh();
    },
  });
}

export function useDeleteTransaction(id: number) {
  const refresh = useRefreshDeals();
  return useMutation({
    mutationFn: () => api.delete(`/financial-transactions/${id}`),
    onSuccess: () => {
      toast.success("Transaction deleted");
      // The page still shows it for a moment, and it is gone
      return refresh(transactionKeys.detail(id));
    },
    onError: (error) =>
      toastApiError(error, "Could not delete the transaction"),
  });
}
