import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import type { Period } from "@/features/transactions/utils";
import { api, getApiErrorInfo, toastApiError, unwrap } from "@/lib/api";
import { enumLabel } from "@/lib/format";
import type { ApiResponse, Dto, Employee, Page } from "@/types";

export type { Employee };
export type EmployeeStatus = NonNullable<Employee["status"]>;

export const employeeKeys = {
  all: ["employees"] as const,
  lists: () => [...employeeKeys.all, "list"] as const,
  detail: (id: number) => [...employeeKeys.all, "detail", id] as const,
};

const get = async <T>(path: string, params?: object): Promise<T> =>
  unwrap(await api.get<ApiResponse<T>>(path, { params }));

export const useEmployees = (query: object) =>
  useQuery({
    queryKey: [...employeeKeys.lists(), query],
    queryFn: () => get<Page<Employee>>("/employees/search", query),
    placeholderData: keepPreviousData,
  });

export const useEmployee = (id: number) =>
  useQuery({
    queryKey: employeeKeys.detail(id),
    queryFn: () => get<Employee>(`/employees/${id}`),
  });

/** What the employee sold. Without dates: since they started. */
export const usePerformance = (id: number, period: Period) =>
  useQuery({
    queryKey: [...employeeKeys.detail(id), "performance", period],
    queryFn: () =>
      get<Dto<"EmployeePerformanceResponse">>(
        `/sales/employee/${id}/performance`,
        period
      ),
    placeholderData: keepPreviousData,
  });

function useRefreshEmployees() {
  const client = useQueryClient();
  return (what: readonly unknown[] = employeeKeys.all) =>
    Promise.all(
      [what, ["picker", "employees"], ["audit-log"]].map((queryKey) =>
        client.invalidateQueries({ queryKey })
      )
    );
}

/** Adds an employee, or updates the one with the given id. */
export function useSaveEmployee(id?: number) {
  const refresh = useRefreshEmployees();
  return useMutation({
    mutationFn: async (body: Record<string, unknown>) =>
      unwrap(
        id
          ? await api.put<ApiResponse<Employee>>(`/employees/${id}`, body)
          : await api.post<ApiResponse<Employee>>("/employees", {
              ...body,
              status: "ACTIVE" satisfies EmployeeStatus,
            })
      ),
    onSuccess: (_, body) => {
      toast.success(
        id
          ? "Employee saved"
          : body.password
            ? "Employee added"
            : "Employee added. The invitation is on its way."
      );
      return refresh();
    },
  });
}

export function useSetEmployeeStatus(id: number) {
  const refresh = useRefreshEmployees();
  return useMutation({
    mutationFn: (status: EmployeeStatus) =>
      api.put(`/employees/${id}/status`, { status }),
    onSuccess: (_, status) => {
      toast.success(`Employee is now ${enumLabel(status).toLowerCase()}`);
      return refresh();
    },
    onError: (error) => toastApiError(error, "Could not change the status"),
  });
}

export function useResetPassword(id: number) {
  return useMutation({
    mutationFn: (newPassword: string) =>
      api.put(`/employees/${id}/password`, { newPassword }),
    onSuccess: () => toast.success("Password set. They are signed out."),
  });
}

/** Whoever has sales or tasks stays, so that these keep their owner. */
export const isStillNeeded = (error: unknown) =>
  ["EMPLOYEE_HAS_SALES", "EMPLOYEE_HAS_TASKS"].includes(
    getApiErrorInfo(error).code ?? ""
  );

export function useDeleteEmployee(id: number) {
  const refresh = useRefreshEmployees();
  return useMutation({
    mutationFn: () => api.delete(`/employees/${id}`),
    onSuccess: () => {
      toast.success("Employee deleted");
      // Not the detail: the page still shows it for a moment, and it is gone
      return refresh(employeeKeys.lists());
    },
    onError: (error) => {
      if (!isStillNeeded(error))
        toastApiError(error, "Could not delete the employee");
    },
  });
}
