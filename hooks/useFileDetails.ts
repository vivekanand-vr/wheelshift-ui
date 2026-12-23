import { useQuery } from "@tanstack/react-query";
import { api, unwrap } from "@/lib/api";
import type { ApiResponse, Dto } from "@/types";

/** File names and sizes: a record holds only the ids of its files. */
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
