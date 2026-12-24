import { useQuery } from "@tanstack/react-query";
import { api, unwrap } from "@/lib/api";
import type { PermissionCode } from "@/lib/rbac";
import type { ApiResponse } from "@/types";
import type { Dashboard, DashboardType } from "./types";

export const DASHBOARDS: Record<
  DashboardType,
  { label: string; path: string; permission: PermissionCode }
> = {
  ADMIN: {
    label: "Business",
    path: "/dashboard/admin",
    permission: "dashboards:admin",
  },
  SALES: {
    label: "Sales",
    path: "/dashboard/sales",
    permission: "dashboards:sales",
  },
  INSPECTOR: {
    label: "Inspections",
    path: "/dashboard/inspector",
    permission: "dashboards:inspector",
  },
  FINANCE: {
    label: "Finance",
    path: "/dashboard/finance",
    permission: "dashboards:finance",
  },
  STORE_MANAGER: {
    label: "Storage",
    path: "/dashboard/store-manager",
    permission: "dashboards:store-manager",
  },
};

export const dashboardKeys = {
  all: ["dashboard"] as const,
  view: (type?: DashboardType) => [...dashboardKeys.all, type ?? "me"] as const,
};

/** The chosen dashboard, or the one the API picks for the user's role. */
export function useDashboard(type?: DashboardType) {
  return useQuery({
    queryKey: dashboardKeys.view(type),
    queryFn: async (): Promise<Dashboard> => {
      if (!type) {
        return unwrap(await api.get<ApiResponse<Dashboard>>("/dashboard/me"));
      }
      const { path } = DASHBOARDS[type];
      const data = unwrap(await api.get<ApiResponse<Dashboard["data"]>>(path));
      return { dashboardType: type, data } as Dashboard;
    },
  });
}
