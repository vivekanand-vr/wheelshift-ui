import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { api, toastApiError, unwrap } from "@/lib/api";
import type { ApiResponse, DtoWith, Page } from "@/types";

export type Location = DtoWith<"StorageLocationResponse", "id" | "name">;

/** The largest page the API returns; there are only a few locations */
const ALL = 100;

export const locationKeys = {
  all: ["locations"] as const,
  list: () => [...locationKeys.all, "list"] as const,
  detail: (id: number) => [...locationKeys.all, "detail", id] as const,
};

export const useLocations = () =>
  useQuery({
    queryKey: locationKeys.list(),
    queryFn: async () =>
      unwrap(
        await api.get<ApiResponse<Page<Location>>>("/storage-locations", {
          params: { size: ALL, sort: "name,asc" },
        })
      ).content,
  });

export const useLocation = (id: number) =>
  useQuery({
    queryKey: locationKeys.detail(id),
    queryFn: async () =>
      unwrap(await api.get<ApiResponse<Location>>(`/storage-locations/${id}`)),
  });

/** Location names and free places also show on dashboards and in pickers. */
export const refreshLocations = (
  client: QueryClient,
  what: readonly unknown[] = locationKeys.all
) =>
  Promise.all([
    client.invalidateQueries({ queryKey: what }),
    client.invalidateQueries({ queryKey: ["picker", "locations"] }),
    client.invalidateQueries({ queryKey: ["dashboard"] }),
  ]);

/** Creates a location, or updates the one with the given id. */
export function useSaveLocation(id?: number) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (body: Record<string, unknown>) =>
      unwrap(
        id
          ? await api.put<ApiResponse<Location>>(
              `/storage-locations/${id}`,
              body
            )
          : await api.post<ApiResponse<Location>>("/storage-locations", body)
      ),
    onSuccess: () => {
      toast.success(id ? "Location saved" : "Location added");
      // Vehicles carry the name of their location
      void client.invalidateQueries({ queryKey: ["vehicles"] });
      return refreshLocations(client);
    },
  });
}

export function useDeleteLocation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.delete(`/storage-locations/${id}`),
    onSuccess: () => {
      toast.success("Location deleted");
      // Not the detail: the page still shows it for a moment, and it is gone
      return refreshLocations(client, locationKeys.list());
    },
    onError: (error) => toastApiError(error, "Could not delete the location"),
  });
}
