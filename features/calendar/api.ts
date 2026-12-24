import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { addDays, parseISO } from "date-fns";
import { toast } from "sonner";
import { api, toastApiError, unwrap } from "@/lib/api";
import { dayOf } from "@/lib/fields";
import type { ApiResponse, DtoWith, Page } from "@/types";

export type CalendarEvent = DtoWith<
  "EventResponse",
  "id" | "type" | "startTime"
>;

export const eventKeys = {
  all: ["events"] as const,
  detail: (id: number) => [...eventKeys.all, "detail", id] as const,
};

const get = async <T>(path: string, params?: object): Promise<T> =>
  unwrap(await api.get<ApiResponse<T>>(path, { params }));

/** The API gives at most 100 events at once, so ask until all are there. */
async function loadRange(from: string, to: string): Promise<CalendarEvent[]> {
  // Its days are in UTC, so take one more on each side and cut off here
  const params = {
    startDate: dayOf(addDays(parseISO(from), -1)),
    endDate: dayOf(addDays(parseISO(to), 1)),
    size: 100,
  };
  const load = (page: number) =>
    get<Page<CalendarEvent>>("/events/date-range", { ...params, page });
  const first = await load(0);
  const others = await Promise.all(
    Array.from({ length: Math.max(0, first.totalPages - 1) }, (_, index) =>
      load(index + 1)
    )
  );
  return [first, ...others]
    .flatMap((page) => page.content)
    .filter(({ startTime }) => {
      const day = dayOf(startTime);
      return from <= day && day <= to;
    });
}

/** Events that start on the given days, the first and the last included */
export const useEvents = (from: string, to: string, enabled = true) =>
  useQuery({
    queryKey: [...eventKeys.all, "range", from, to],
    queryFn: () => loadRange(from, to),
    placeholderData: keepPreviousData,
    enabled,
  });

export const useEvent = (id: number) =>
  useQuery({
    queryKey: eventKeys.detail(id),
    queryFn: () => get<CalendarEvent>(`/events/${id}`),
  });

type VehicleIds = Pick<CalendarEvent, "carId" | "motorcycleId">;

/** What else a vehicle is booked for on a day */
export function useVehicleEvents(
  { carId, motorcycleId }: VehicleIds,
  day: string,
  /** The event that asks */
  own?: number
) {
  const { data } = useEvents(day, day, !!day && !!(carId || motorcycleId));
  return (data ?? []).filter(
    (event) =>
      event.id !== own &&
      // While the day changes, the events of the day before are still there
      dayOf(event.startTime) === day &&
      event.carId === carId &&
      event.motorcycleId === motorcycleId
  );
}

const useRefresh = () => {
  const client = useQueryClient();
  return (gone?: number) =>
    client.invalidateQueries({
      predicate: ({ queryKey }) =>
        // Clients list their appointments as well
        queryKey.includes("events") &&
        !(
          gone !== undefined &&
          queryKey[1] === "detail" &&
          queryKey[2] === gone
        ),
    });
};

/** Creates an event, or updates the one with the given id. */
export function useSaveEvent(id?: number) {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: async (body: Record<string, unknown>) =>
      unwrap(
        id
          ? await api.put<ApiResponse<CalendarEvent>>(`/events/${id}`, body)
          : await api.post<ApiResponse<CalendarEvent>>("/events", body)
      ),
    onSuccess: () => {
      toast.success(id ? "Changes saved" : "Appointment added");
      return refresh();
    },
  });
}

export function useDeleteEvent(id: number) {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: () => api.delete(`/events/${id}`),
    onSuccess: () => {
      toast.success("Appointment deleted");
      return refresh(id);
    },
    onError: (error) =>
      toastApiError(error, "Could not delete the appointment"),
  });
}
