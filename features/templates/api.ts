import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { api, toastApiError, unwrap } from "@/lib/api";
import type { ApiResponse, Dto, DtoWith, Page } from "@/types";

export type Template = DtoWith<
  "NotificationTemplateResponse",
  "id" | "name" | "channel" | "content"
>;
export type TemplateRequest = Dto<"NotificationTemplateRequest">;

const PATH = "/notifications/templates";
const KEY = ["templates"] as const;

const getPage = async (path: string, params: object) =>
  unwrap(await api.get<ApiResponse<Page<Template>>>(path, { params }));

export const useTemplates = ({
  channel,
  ...paging
}: {
  channel?: string;
  page: number;
  size: number;
}) =>
  useQuery({
    queryKey: [...KEY, "list", channel, paging],
    queryFn: () =>
      getPage(channel ? `${PATH}/channel/${channel}` : PATH, paging),
    placeholderData: keepPreviousData,
  });

/** All of them, to know what exists; there are only a few */
export const useAllTemplates = () =>
  useQuery({
    queryKey: [...KEY, "all"],
    queryFn: async () => (await getPage(PATH, { size: 100 })).content,
  });

export const useTemplate = (id: number) =>
  useQuery({
    queryKey: [...KEY, "detail", id],
    queryFn: async () =>
      unwrap(await api.get<ApiResponse<Template>>(`${PATH}/${id}`)),
  });

/** Adds a template, or updates the one with the given id. */
export function useSaveTemplate(id?: number) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (body: TemplateRequest) =>
      unwrap(
        id
          ? await api.put<ApiResponse<Template>>(`${PATH}/${id}`, body)
          : await api.post<ApiResponse<Template>>(PATH, body)
      ),
    onSuccess: () => {
      toast.success(id ? "Template saved" : "Template added");
      return client.invalidateQueries({ queryKey: KEY });
    },
  });
}

export function useDeleteTemplate(id: number) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => api.delete(`${PATH}/${id}`),
    onSuccess: () => {
      toast.success("Template deleted");
      return client.invalidateQueries({
        predicate: ({ queryKey }) =>
          queryKey[0] === KEY[0] && queryKey[1] !== "detail",
      });
    },
    onError: (error) => toastApiError(error, "Could not delete the template"),
  });
}
