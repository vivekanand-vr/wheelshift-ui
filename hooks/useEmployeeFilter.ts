import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/features/auth";
import { api, unwrap } from "@/lib/api";
import type { ApiResponse, EmployeeLookup, Page } from "@/types";

/** In links and filters, instead of the id of whoever looks at the page */
const ME = "me";

/** Choices of a filter by employee, with the user on top as `mine`. */
export function useEmployeeFilter(mine: string) {
  const { user } = useAuth();
  const { data: employees = [] } = useQuery({
    queryKey: ["picker", "employees", "all"],
    queryFn: async () =>
      unwrap(
        await api.get<ApiResponse<Page<EmployeeLookup>>>("/employees/lookup", {
          params: { status: "ACTIVE", size: 100 },
        })
      ).content,
  });

  return {
    options: [
      { value: ME, label: mine },
      ...employees
        .filter(({ id }) => id !== user?.employeeId)
        .map(({ id, name }) => ({ value: String(id), label: name })),
    ],
    /** The employee id that a chosen value stands for */
    toId: (value?: string) => (value === ME ? String(user?.employeeId) : value),
  };
}
