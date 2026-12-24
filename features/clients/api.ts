import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { api, toastApiError, unwrap } from "@/lib/api";
import type { ApiResponse, DtoWith, Page } from "@/types";

export type Client = DtoWith<"ClientResponse", "id" | "name">;
export type ClientStatus = NonNullable<Client["status"]>;
export type ClientReservation = DtoWith<"ReservationResponse", "id">;
export type ClientSale = DtoWith<"SaleResponse", "id">;
export type ClientEvent = DtoWith<"EventResponse", "id">;

export const clientKeys = {
  all: ["clients"] as const,
  lists: () => [...clientKeys.all, "list"] as const,
  detail: (id: number) => [...clientKeys.all, "detail", id] as const,
};

const get = async <T>(path: string, params?: object): Promise<T> =>
  unwrap(await api.get<ApiResponse<T>>(path, { params }));

export interface ClientQuery {
  page: number;
  size: number;
  sort?: string;
  searchTerm?: string;
  status?: string;
}

/** The API searches or filters by status, not both. */
export function clientsRequest({ searchTerm, status, ...paging }: ClientQuery) {
  if (searchTerm)
    return { path: "/clients/search", params: { ...paging, searchTerm } };
  if (status) return { path: `/clients/status/${status}`, params: paging };
  return { path: "/clients", params: paging };
}

export const useClients = (query: ClientQuery) =>
  useQuery({
    queryKey: [...clientKeys.lists(), query],
    queryFn: () => {
      const { path, params } = clientsRequest(query);
      return get<Page<Client>>(path, params);
    },
    placeholderData: keepPreviousData,
  });

export const useClient = (id: number, enabled = true) =>
  useQuery({
    queryKey: clientKeys.detail(id),
    queryFn: () => get<Client>(`/clients/${id}`),
    enabled,
  });

/** Reservations, purchases or appointments of one client, latest first */
export const useClientRecords = <T>(
  id: number,
  kind: "reservations" | "sales" | "events",
  sort: string
) =>
  useQuery({
    queryKey: [...clientKeys.detail(id), kind],
    queryFn: () =>
      get<Page<T>>(`/${kind}/client/${id}`, {
        size: 100,
        sort: `${sort},desc`,
      }),
  });

/** Leads carry the name of their client. */
function useRefreshClients() {
  const client = useQueryClient();
  return (what: readonly unknown[] = clientKeys.all) =>
    Promise.all([
      client.invalidateQueries({ queryKey: what }),
      client.invalidateQueries({ queryKey: ["picker", "clients"] }),
      client.invalidateQueries({ queryKey: ["leads"] }),
    ]);
}

/** Creates a client, or updates the one with the given id. */
export function useSaveClient(id?: number) {
  const refresh = useRefreshClients();
  return useMutation({
    mutationFn: async (body: Record<string, unknown>) =>
      unwrap(
        id
          ? await api.put<ApiResponse<Client>>(`/clients/${id}`, body)
          : await api.post<ApiResponse<Client>>("/clients", {
              ...body,
              // Without it the API saves none, and the client gets no leads
              status: "ACTIVE" satisfies ClientStatus,
            })
      ),
    onSuccess: () => {
      toast.success(id ? "Client saved" : "Client added");
      return refresh();
    },
  });
}

export function useSetClientStatus(id: number) {
  const refresh = useRefreshClients();
  return useMutation({
    mutationFn: (status: ClientStatus) =>
      api.put(`/clients/${id}/status`, { status }),
    onSuccess: (_, status) => {
      toast.success(
        status === "ACTIVE" ? "Client set active" : "Client set inactive"
      );
      return refresh();
    },
    onError: (error) => toastApiError(error, "Could not change the status"),
  });
}

export function useDeleteClient(id: number) {
  const refresh = useRefreshClients();
  return useMutation({
    mutationFn: () => api.delete(`/clients/${id}`),
    onSuccess: () => {
      toast.success("Client deleted");
      // Not the detail: the page still shows it for a moment, and it is gone
      return refresh(clientKeys.lists());
    },
    onError: (error) => toastApiError(error, "Could not delete the client"),
  });
}
