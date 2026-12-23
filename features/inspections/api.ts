import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import type { Car, Vehicle } from "@/features/vehicles/types";
import { toVehicle } from "@/features/vehicles/utils";
import { api, toastApiError, unwrap } from "@/lib/api";
import type { VehicleKind } from "@/lib/constants/vehicles";
import { today } from "@/lib/fields";
import type { ApiResponse, Page } from "@/types";
import type { CarInspection, Inspection, MotorcycleInspection } from "./types";
import { toInspection } from "./utils";

type Raw = CarInspection | MotorcycleInspection;

export const inspectionKeys = {
  all: ["inspections"] as const,
  lists: () => [...inspectionKeys.all, "list"] as const,
  detail: (kind: VehicleKind, id: number) =>
    [...inspectionKeys.all, "detail", kind, id] as const,
};

const PATHS: Record<VehicleKind, string> = {
  car: "/car-inspections",
  motorcycle: "/motorcycle-inspections",
};

const get = async <T>(path: string, params?: object): Promise<T> =>
  unwrap(await api.get<ApiResponse<T>>(path, { params }));

const getPage = async (
  kind: VehicleKind,
  path: string,
  params: object
): Promise<Page<Inspection>> => {
  const page = await get<Page<Raw>>(`${PATHS[kind]}${path}`, params);
  return {
    ...page,
    content: page.content.map((data) => toInspection(kind, data)),
  };
};

export interface HistoryQuery {
  page: number;
  size: number;
  /** One of MOTORCYCLE_LISTS, or a rating */
  show?: string;
  startDate?: string;
  endDate?: string;
}

/** Lists that the API has for motorcycles only */
export const MOTORCYCLE_LISTS = {
  FAILED: { label: "Failed", path: "/failed" },
  NEEDS_REPAIR: { label: "Needs repair", path: "/requiring-repair" },
  ACCIDENT: { label: "Accident history", path: "/accident-history" },
} as const;

/** Every filter is an address of its own, so only one applies at a time. */
export function historyRequest({
  show,
  startDate,
  endDate,
  page,
  size,
}: HistoryQuery) {
  const params = { page, size };
  if (show) {
    const list = MOTORCYCLE_LISTS[show as keyof typeof MOTORCYCLE_LISTS];
    const path = list?.path ?? `/condition/${encodeURIComponent(show)}`;
    return { path, params };
  }
  if (startDate || endDate) {
    // The API wants both ends
    return {
      path: "/date-range",
      params: {
        ...params,
        startDate: startDate ?? "2000-01-01",
        endDate: endDate ?? today(),
      },
    };
  }
  return { path: "", params };
}

/** Latest first */
export const useInspections = (kind: VehicleKind, query: HistoryQuery) =>
  useQuery({
    queryKey: [...inspectionKeys.lists(), kind, query],
    queryFn: () => {
      const { path, params } = historyRequest(query);
      return getPage(kind, path, params);
    },
    placeholderData: keepPreviousData,
  });

/** All inspections of one vehicle, latest first */
export const useVehicleInspections = (kind: VehicleKind, vehicleId: number) =>
  useQuery({
    queryKey: [...inspectionKeys.lists(), kind, "vehicle", vehicleId],
    queryFn: () => getPage(kind, `/${kind}/${vehicleId}`, { size: 100 }),
  });

export const useInspection = (kind: VehicleKind, id: number) =>
  useQuery({
    queryKey: inspectionKeys.detail(kind, id),
    queryFn: async () =>
      toInspection(kind, await get<Raw>(`${PATHS[kind]}/${id}`)),
  });

/** Cars in stock without an inspection in the last `days` days */
export const useCarsToInspect = (query: {
  days: number;
  page: number;
  size: number;
}) =>
  useQuery({
    queryKey: [...inspectionKeys.lists(), "queue", query],
    queryFn: async (): Promise<Page<Vehicle>> => {
      const { days, ...params } = query;
      const page = await get<Page<Car>>(`${PATHS.car}/requiring-inspection`, {
        ...params,
        daysSinceLastInspection: days,
      });
      return {
        ...page,
        content: page.content.map((car) => toVehicle("car", car)),
      };
    },
    placeholderData: keepPreviousData,
  });

/** Creates an inspection, or updates the one with the given id. */
export function useSaveInspection(kind: VehicleKind, id?: number) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (body: Record<string, unknown>) =>
      toInspection(
        kind,
        unwrap(
          id
            ? await api.put<ApiResponse<Raw>>(`${PATHS[kind]}/${id}`, body)
            : await api.post<ApiResponse<Raw>>(PATHS[kind], body)
        )
      ),
    onSuccess: () => client.invalidateQueries({ queryKey: inspectionKeys.all }),
  });
}

export function useDeleteInspection(kind: VehicleKind, id: number) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => api.delete(`${PATHS[kind]}/${id}`),
    onSuccess: () => {
      toast.success("Inspection deleted");
      // Not the detail: the page still shows it for a moment, and it is gone
      return client.invalidateQueries({ queryKey: inspectionKeys.lists() });
    },
    onError: (error) => toastApiError(error, "Could not delete the inspection"),
  });
}
