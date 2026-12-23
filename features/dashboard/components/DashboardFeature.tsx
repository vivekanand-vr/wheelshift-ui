"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { Container, ErrorState, PageHeader } from "@/components/common";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Typography } from "@/components/ui/typography";
import { useCan } from "@/lib/rbac";
import { cn } from "@/lib/utils";
import { DASHBOARDS, useDashboard } from "../api";
import type { Dashboard, DashboardType } from "../types";
import { AdminDashboard } from "./AdminDashboard";
import { DashboardSkeleton } from "./DashboardSkeleton";
import { FinanceDashboard } from "./FinanceDashboard";
import { InspectorDashboard } from "./InspectorDashboard";
import { SalesDashboard } from "./SalesDashboard";
import { StoreManagerDashboard } from "./StoreManagerDashboard";

const TYPES = Object.keys(DASHBOARDS) as DashboardType[];

function DashboardView({ dashboard }: { dashboard: Dashboard }) {
  switch (dashboard.dashboardType) {
    case "ADMIN":
      return <AdminDashboard data={dashboard.data} />;
    case "SALES":
      return <SalesDashboard data={dashboard.data} />;
    case "INSPECTOR":
      return <InspectorDashboard data={dashboard.data} />;
    case "FINANCE":
      return <FinanceDashboard data={dashboard.data} />;
    case "STORE_MANAGER":
      return <StoreManagerDashboard data={dashboard.data} />;
  }
}

export function DashboardFeature() {
  const can = useCan();
  const router = useRouter();
  const pathname = usePathname();
  const available = TYPES.filter((type) => can(DASHBOARDS[type].permission));

  const requested = useSearchParams().get("view");
  const selected = available.find((type) => type === requested);
  const { data, error, isFetching, refetch } = useDashboard(selected);

  return (
    <Container>
      <PageHeader
        title="Dashboard"
        description="Figures can be up to 5 minutes old"
        actions={
          <>
            {available.length > 1 && data && (
              <Select
                value={data.dashboardType}
                onValueChange={(type) =>
                  router.replace(`${pathname}?view=${type}`, { scroll: false })
                }
              >
                <SelectTrigger aria-label="Dashboard" className="min-w-36">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {available.map((type) => (
                    <SelectItem key={type} value={type}>
                      {DASHBOARDS[type].label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            <Button
              variant="outline"
              onClick={() => refetch()}
              disabled={isFetching}
            >
              <RefreshCw className={cn(isFetching && "animate-spin")} />
              Refresh
            </Button>
          </>
        }
      />
      {data ? (
        <DashboardView dashboard={data} />
      ) : error ? (
        <ErrorState error={error} noun="dashboard" onRetry={() => refetch()} />
      ) : (
        <>
          <Typography className="sr-only">Loading dashboard</Typography>
          <DashboardSkeleton />
        </>
      )}
    </Container>
  );
}
