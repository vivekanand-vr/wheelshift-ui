import type { Dto } from "@/types";

export type AdminDashboardData = Dto<"AdminDashboardResponse">;
export type SalesDashboardData = Dto<"SalesDashboardResponse">;
export type FinanceDashboardData = Dto<"FinanceDashboardResponse">;
export type StoreManagerDashboardData = Dto<"StoreManagerDashboardResponse">;

/**
 * The spec has one `PersonalStats` for two backend classes of that name and
 * describes the sales one, so the inspector's is written out here.
 */
export type InspectorDashboardData = Omit<
  Dto<"InspectorDashboardResponse">,
  "personalStats"
> & {
  personalStats?: {
    completedThisMonth?: number;
    totalCompleted?: number;
    passRate?: number;
    avgRepairCost?: number;
  };
};

/** Each dashboard type with its data */
export type Dashboard =
  | { dashboardType: "ADMIN"; data: AdminDashboardData }
  | { dashboardType: "SALES"; data: SalesDashboardData }
  | { dashboardType: "INSPECTOR"; data: InspectorDashboardData }
  | { dashboardType: "FINANCE"; data: FinanceDashboardData }
  | { dashboardType: "STORE_MANAGER"; data: StoreManagerDashboardData };

export type DashboardType = Dashboard["dashboardType"];

export type NotificationsData = NonNullable<
  AdminDashboardData["notifications"]
>;
