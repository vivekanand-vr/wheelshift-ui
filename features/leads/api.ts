import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { api, toastApiError, unwrap } from "@/lib/api";
import { enumLabel } from "@/lib/format";
import type { ApiResponse, Dto, Page } from "@/types";
import type { Lead, LeadScore, LeadStatus } from "./types";
import { partiesOf } from "@/features/vehicles/utils";

export const leadKeys = {
  all: ["leads"] as const,
  lists: () => [...leadKeys.all, "list"] as const,
  detail: (id: number) => [...leadKeys.all, "detail", id] as const,
};

const SCORES_STALE_TIME = 5 * 60 * 1000;

export interface LeadQuery {
  page: number;
  size: number;
  sort?: string;
  status?: string;
  clientId?: string;
  assignedEmployeeId?: string;
  /** Open leads to contact by this day, late ones included */
  followUpBy?: string;
  startDate?: string;
  endDate?: string;
}

/** Latest first, unless sorted otherwise */
export const useLeads = (query: LeadQuery) =>
  useQuery({
    queryKey: [...leadKeys.lists(), query],
    queryFn: async () =>
      unwrap(
        await api.get<ApiResponse<Page<Lead>>>("/inquiries/search", {
          params: query,
        })
      ),
    placeholderData: keepPreviousData,
  });

export const useLead = (id: number) =>
  useQuery({
    queryKey: leadKeys.detail(id),
    queryFn: async () =>
      unwrap(await api.get<ApiResponse<Lead>>(`/inquiries/${id}`)),
  });

/** Scores by lead id; undefined while they load or when the AI is off. */
export const useLeadScores = (ids: number[], enabled: boolean) =>
  useQuery({
    queryKey: [...leadKeys.all, "scores", ids],
    queryFn: async () => {
      const batch = unwrap(
        await api.post<ApiResponse<Dto<"LeadScoreBatchResponse">>>(
          "/lead-scoring/inquiries/batch",
          { inquiryIds: ids }
        )
      );
      if (!batch.aiAvailable) return null;
      const results = (batch.results ?? []) as LeadScore[];
      return new Map(results.map((score) => [score.inquiryId, score]));
    },
    enabled: enabled && ids.length > 0,
    placeholderData: keepPreviousData,
    staleTime: SCORES_STALE_TIME,
    retry: false,
  });

export const useLeadScore = (id: number, enabled: boolean) =>
  useQuery({
    queryKey: [...leadKeys.detail(id), "score"],
    queryFn: async () => {
      const score = unwrap(
        await api.get<ApiResponse<LeadScore>>(`/lead-scoring/inquiries/${id}`)
      );
      return score.aiAvailable && score.score != null ? score : null;
    },
    enabled,
    staleTime: SCORES_STALE_TIME,
    retry: false,
  });

/** The dashboards count leads too. */
function useRefreshLeads() {
  const client = useQueryClient();
  return (what: readonly unknown[] = leadKeys.all) =>
    Promise.all([
      client.invalidateQueries({ queryKey: what }),
      client.invalidateQueries({ queryKey: ["dashboard"] }),
    ]);
}

export function useCreateLead() {
  const refresh = useRefreshLeads();
  return useMutation({
    mutationFn: async (body: Record<string, unknown>) =>
      unwrap(await api.post<ApiResponse<Lead>>("/inquiries", body)),
    onSuccess: () => {
      toast.success("Lead added");
      return refresh();
    },
  });
}

/** Saves the given fields; the others stay as they are. */
export function useUpdateLead(lead: Lead) {
  const refresh = useRefreshLeads();
  return useMutation({
    mutationFn: (changes: Record<string, unknown>) =>
      api.put(`/inquiries/${lead.id}`, { ...partiesOf(lead), ...changes }),
    onSuccess: (_, { status }) => {
      toast.success(
        status === "RESPONDED" ? "Lead marked as responded" : "Changes saved"
      );
      return refresh();
    },
  });
}

export function useSetLeadStatus(id: number) {
  const refresh = useRefreshLeads();
  return useMutation({
    mutationFn: (status: LeadStatus) =>
      api.put(`/inquiries/${id}/status`, { status }),
    onSuccess: (_, status) => {
      toast.success(`Status changed to ${enumLabel(status).toLowerCase()}`);
      return refresh();
    },
    onError: (error) => {
      toastApiError(error, "Could not change the status");
      return refresh(); // someone else may have changed it
    },
  });
}

export function useAssignLead(id: number) {
  const refresh = useRefreshLeads();
  return useMutation({
    mutationFn: ({ id: employeeId }: { id: number; name: string }) =>
      api.put(`/inquiries/${id}/assign`, { employeeId }),
    onSuccess: (_, { name }) => {
      toast.success(`Assigned to ${name}`);
      return refresh();
    },
    onError: (error) => toastApiError(error, "Could not assign the lead"),
  });
}

export function useDeleteLead(id: number) {
  const refresh = useRefreshLeads();
  return useMutation({
    mutationFn: () => api.delete(`/inquiries/${id}`),
    onSuccess: () => {
      toast.success("Lead deleted");
      // Not the detail: the page still shows it for a moment, and it is gone
      return refresh(leadKeys.lists());
    },
    onError: (error) => toastApiError(error, "Could not delete the lead"),
  });
}
