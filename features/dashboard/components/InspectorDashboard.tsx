import {
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  Wrench,
} from "lucide-react";
import { ResultBadge } from "@/features/inspections/components/ResultBadge";
import { inspectionPath } from "@/lib/constants/vehicles";
import {
  formatDate,
  formatMoney,
  formatNumber,
  formatPercent,
} from "@/lib/format";
import type { InspectorDashboardData } from "../types";
import { plural, vehicleName } from "../utils";
import {
  KpiCard,
  KpiGrid,
  NotificationsWidget,
  Widget,
  WidgetGrid,
  WidgetList,
} from "./widgets";

export function InspectorDashboard({ data }: { data: InspectorDashboardData }) {
  const {
    inspectionQueue: queue,
    personalStats: stats,
    vehicleStatus,
    assignedTasks: tasks,
  } = data;

  return (
    <div className="flex flex-col gap-5">
      <KpiGrid>
        <KpiCard
          label="Vehicles to inspect"
          value={formatNumber(queue?.pendingInspections)}
          icon={ClipboardList}
          detail={`${formatNumber(queue?.overdue)} overdue`}
          href="/inspections/queue"
        />
        <KpiCard
          label="Completed this month"
          value={formatNumber(stats?.completedThisMonth)}
          icon={ClipboardCheck}
          tone="info"
          detail={`${formatNumber(stats?.totalCompleted)} in total`}
          href="/inspections"
        />
        <KpiCard
          label="Pass rate"
          value={formatPercent(stats?.passRate)}
          icon={CheckCircle2}
          tone="success"
        />
        <KpiCard
          label="Average repair cost"
          value={formatMoney(stats?.avgRepairCost)}
          icon={Wrench}
          tone="warning"
        />
      </KpiGrid>

      <WidgetGrid>
        <Widget title="My work">
          <WidgetList
            empty="Nothing planned"
            rows={[
              {
                key: "today",
                title: "Inspections scheduled today",
                detail: `${formatNumber(queue?.scheduledThisWeek)} this week`,
                aside: formatNumber(queue?.scheduledToday),
                href: "/calendar?view=day&type=INSPECTION",
              },
              {
                key: "tasks",
                title: "My tasks",
                detail: `${formatNumber(tasks?.highPriority)} high priority, ${formatNumber(tasks?.dueToday)} due today`,
                aside: formatNumber(tasks?.total),
                href: "/tasks?assignee=me",
              },
              {
                key: "failed",
                title: "Failed inspections",
                aside: formatNumber(vehicleStatus?.failedInspections),
                href: "/inspections",
              },
              {
                key: "maintenance",
                title: "Vehicles in maintenance",
                aside: formatNumber(vehicleStatus?.inMaintenance),
                href: "/cars",
              },
            ]}
          />
        </Widget>

        <Widget title="To inspect by location">
          <WidgetList
            empty="No locations"
            rows={(data.locationSummary ?? []).map((location, index) => ({
              key: location.locationId ?? index,
              title: location.locationName,
              detail: plural(location.vehicleCount, "vehicle"),
              aside: formatNumber(location.pendingInspections),
              href: "/locations",
            }))}
          />
        </Widget>

        <Widget title="Recent car inspections" description="By all inspectors">
          <WidgetList
            empty="No inspections yet"
            rows={(data.recentInspections ?? []).map((inspection, index) => ({
              key: inspection.inspectionId ?? index,
              title: vehicleName(inspection),
              detail: formatDate(inspection.inspectionDate),
              aside: <ResultBadge passed={inspection.inspectionPass} />,
              href: inspection.inspectionId
                ? inspectionPath("car", inspection.inspectionId)
                : undefined,
            }))}
          />
        </Widget>

        <NotificationsWidget data={data.notifications} />
      </WidgetGrid>
    </div>
  );
}
