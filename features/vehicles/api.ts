import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { refreshLocations } from "@/features/locations/api";
import { api, toastApiError, unwrap } from "@/lib/api";
import { VEHICLE_KINDS, type VehicleKind } from "@/lib/constants/vehicles";
import { enumLabel } from "@/lib/format";
import type { ApiResponse, Dto, DtoWith, Page } from "@/types";
import type { Car, Motorcycle, Movement, Vehicle } from "./types";
import { toVehicle } from "./utils";

export const vehicleKeys = {
  all: ["vehicles"] as const,
  lists: () => [...vehicleKeys.all, "list"] as const,
  list: (kind: VehicleKind, query: object) =>
    [...vehicleKeys.lists(), kind, query] as const,
  detail: (kind: VehicleKind, id: number) =>
    [...vehicleKeys.all, "detail", kind, id] as const,
};

const get = async <T>(path: string, params?: object): Promise<T> =>
  unwrap(await api.get<ApiResponse<T>>(path, { params }));

export const useVehicles = (kind: VehicleKind, query: object) =>
  useQuery({
    queryKey: vehicleKeys.list(kind, query),
    queryFn: async (): Promise<Page<Vehicle>> => {
      const page = await get<Page<Car | Motorcycle>>(
        `${VEHICLE_KINDS[kind].path}/search`,
        query
      );
      return {
        ...page,
        content: page.content.map((data) => toVehicle(kind, data)),
      };
    },
    placeholderData: keepPreviousData,
  });

export const useVehicle = (kind: VehicleKind, id: number, enabled = true) =>
  useQuery({
    queryKey: vehicleKeys.detail(kind, id),
    queryFn: async () =>
      toVehicle(
        kind,
        await get<Car | Motorcycle>(`${VEHICLE_KINDS[kind].path}/${id}`)
      ),
    enabled,
  });

export const useMovements = (kind: VehicleKind, id: number) =>
  useQuery({
    queryKey: [...vehicleKeys.detail(kind, id), "movements"],
    queryFn: () =>
      get<Page<Movement>>(`${VEHICLE_KINDS[kind].path}/${id}/movements`, {
        size: 100,
        sort: "movedAt,desc",
      }),
  });

type SimilarVehicle = DtoWith<"SimilarCarDto", "id"> &
  Partial<Omit<Dto<"SimilarMotorcycleDto">, "id" | "status">>;

/** Suggestions of the AI service; empty while it is unavailable. */
export const useSimilarVehicles = (
  kind: VehicleKind,
  id: number,
  enabled = true
) =>
  useQuery({
    queryKey: [...vehicleKeys.detail(kind, id), "similar"],
    queryFn: async () => {
      const result = await get<{
        similaritiesAvailable?: boolean;
        similarCars?: SimilarVehicle[];
        similarMotorcycles?: SimilarVehicle[];
      }>(`/recommendations${VEHICLE_KINDS[kind].path}/${id}/similar`);
      return result.similaritiesAvailable
        ? (result.similarCars ?? result.similarMotorcycles ?? [])
        : [];
    },
    retry: false,
    enabled,
  });

/** File names and sizes: a vehicle holds only the ids of its documents. */
export const useFileDetails = (fileIds: string[]) =>
  useQuery({
    queryKey: ["files", fileIds],
    queryFn: async () =>
      unwrap(
        await api.post<ApiResponse<Dto<"FileMetadataResponse">[]>>(
          "/files/batch-metadata",
          fileIds
        )
      ),
    enabled: fileIds.length > 0,
  });

/** Stock figures also show in lists, pickers, locations and dashboards. */
function useRefreshVehicles() {
  const client = useQueryClient();
  return (what: readonly unknown[] = vehicleKeys.all) =>
    Promise.all([
      client.invalidateQueries({ queryKey: what }),
      client.invalidateQueries({ queryKey: ["picker", "vehicles"] }),
      refreshLocations(client),
    ]);
}

/** Creates a vehicle, or updates the one with the given id. */
export function useSaveVehicle(kind: VehicleKind, id?: number) {
  const refresh = useRefreshVehicles();
  const { path, noun } = VEHICLE_KINDS[kind];
  return useMutation({
    mutationFn: async (body: Record<string, unknown>) =>
      unwrap(
        id
          ? await api.put<ApiResponse<Car | Motorcycle>>(`${path}/${id}`, body)
          : await api.post<ApiResponse<Car | Motorcycle>>(path, body)
      ),
    onSuccess: () => {
      toast.success(id ? "Changes saved" : `${enumLabel(noun)} added`);
      return refresh();
    },
  });
}

export function useMoveVehicle(kind: VehicleKind, id: number) {
  const refresh = useRefreshVehicles();
  return useMutation({
    mutationFn: ({ locationId }: { locationId: number; name: string }) =>
      api.post(`${VEHICLE_KINDS[kind].path}/${id}/move`, { locationId }),
    onSuccess: (_, { name }) => {
      toast.success(`Moved to ${name}`);
      return refresh();
    },
    onError: (error) => {
      toastApiError(error, "Could not move the vehicle");
      return refresh(); // the location may have filled up in the meantime
    },
  });
}

export function useSetVehicleStatus(kind: VehicleKind, id: number) {
  const refresh = useRefreshVehicles();
  return useMutation({
    mutationFn: (status: string) =>
      api.put(`${VEHICLE_KINDS[kind].path}/${id}/status`, { status }),
    onSuccess: (_, status) => {
      toast.success(`Status changed to ${enumLabel(status).toLowerCase()}`);
      return refresh();
    },
    onError: (error) => toastApiError(error, "Could not change the status"),
  });
}

export function useDeleteVehicle(kind: VehicleKind, id: number) {
  const refresh = useRefreshVehicles();
  const { path, noun } = VEHICLE_KINDS[kind];
  return useMutation({
    mutationFn: () => api.delete(`${path}/${id}`),
    onSuccess: () => {
      toast.success(`${enumLabel(noun)} deleted`);
      // Not the detail: the page still shows it for a moment, and it is gone
      return refresh(vehicleKeys.lists());
    },
    onError: (error) => toastApiError(error, "Could not delete the vehicle"),
  });
}
