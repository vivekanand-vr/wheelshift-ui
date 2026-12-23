import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { api, toastApiError, unwrap } from "@/lib/api";
import type { VehicleKind } from "@/lib/constants/vehicles";
import type { ApiResponse, DtoWith, Page } from "@/types";

type Named = "id" | "make" | "model";

/** A car or motorcycle model; each kind has a few fields of its own */
export type VehicleModel = DtoWith<"CarModelResponse", Named> &
  Partial<DtoWith<"MotorcycleModelResponse", Named>>;

const ENDPOINTS: Record<VehicleKind, string> = {
  car: "/car-models",
  motorcycle: "/motorcycle-models",
};

const MAX_VARIANTS = 100;

export const modelKeys = {
  all: ["vehicle-models"] as const,
  list: (kind: VehicleKind, query: object) =>
    [...modelKeys.all, kind, "list", query] as const,
  makes: (kind: VehicleKind) => [...modelKeys.all, kind, "makes"] as const,
};

const get = async <T>(path: string, params?: object): Promise<T> =>
  unwrap(await api.get<ApiResponse<T>>(path, { params }));

const search = (kind: VehicleKind, params: object) =>
  get<Page<VehicleModel>>(`${ENDPOINTS[kind]}/search`, params);

export const useVehicleModels = (kind: VehicleKind, query: object) =>
  useQuery({
    queryKey: modelKeys.list(kind, query),
    queryFn: () => search(kind, query),
    placeholderData: keepPreviousData,
  });

export const fetchMakes = (kind: VehicleKind) =>
  get<string[]>(`${ENDPOINTS[kind]}/makes`);

export const fetchModelNames = (kind: VehicleKind, make: string) =>
  get<string[]>(`${ENDPOINTS[kind]}/models`, { make });

/** All variants of exactly this make and model; the search matches parts. */
export const fetchVariants = async (
  kind: VehicleKind,
  make: string,
  model: string
) =>
  (await search(kind, { make, model, size: MAX_VARIANTS })).content.filter(
    (variant) => variant.make === make && variant.model === model
  );

export const useMakes = (kind: VehicleKind) =>
  useQuery({
    queryKey: modelKeys.makes(kind),
    queryFn: () => fetchMakes(kind),
    staleTime: 10 * 60 * 1000,
  });

export const useBodyTypes = () =>
  useQuery({
    queryKey: [...modelKeys.all, "body-types"],
    queryFn: () => get<string[]>("/car-models/body-types"),
    staleTime: 10 * 60 * 1000,
  });

const useRefreshModels = () => {
  const client = useQueryClient();
  return () =>
    Promise.all([
      client.invalidateQueries({ queryKey: modelKeys.all }),
      client.invalidateQueries({ queryKey: ["picker", "models"] }),
      client.invalidateQueries({ queryKey: ["vehicles"] }),
    ]);
};

export function useSaveModel(kind: VehicleKind, id?: number) {
  const refresh = useRefreshModels();
  const endpoint = ENDPOINTS[kind];
  return useMutation({
    mutationFn: async (body: Record<string, unknown>) =>
      unwrap(
        id
          ? await api.put<ApiResponse<VehicleModel>>(`${endpoint}/${id}`, body)
          : await api.post<ApiResponse<VehicleModel>>(endpoint, body)
      ),
    onSuccess: () => {
      toast.success(id ? "Model saved" : "Model added");
      return refresh();
    },
  });
}

export function useDeleteModel(kind: VehicleKind) {
  const refresh = useRefreshModels();
  return useMutation({
    mutationFn: (id: number) => api.delete(`${ENDPOINTS[kind]}/${id}`),
    onSuccess: () => {
      toast.success("Model deleted");
      return refresh();
    },
    onError: (error) => toastApiError(error, "Could not delete the model"),
  });
}
