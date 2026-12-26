import { ArrowRightLeft, MapPin, Warehouse, Wrench } from "lucide-react";
import {
  enumLabel,
  formatNumber,
  formatPercent,
  formatRelative,
} from "@/lib/format";
import type { StoreManagerDashboardData } from "../types";
import { plural, vehicleHref } from "../utils";
import {
  CountBars,
  KpiCard,
  KpiGrid,
  NotificationsWidget,
  Widget,
  WidgetGrid,
  WidgetList,
} from "./widgets";

export function StoreManagerDashboard({
  data,
}: {
  data: StoreManagerDashboardData;
}) {
  const {
    locationOverview: locations,
    vehicleDistribution: vehicles,
    movements,
    capacityAlerts: alerts,
    performance,
  } = data;

  return (
    <div className="flex flex-col gap-5">
      <KpiGrid>
        <KpiCard
          label="Locations"
          value={formatNumber(locations?.totalLocations)}
          icon={MapPin}
          href="/locations"
        />
        <KpiCard
          label="Occupancy"
          value={formatPercent(locations?.utilizationRate)}
          icon={Warehouse}
          tone="info"
          detail={`${formatNumber(locations?.currentOccupancy)} of ${formatNumber(locations?.totalCapacity)} places used`}
          href="/locations"
        />
        <KpiCard
          label="In maintenance"
          value={formatNumber(data.maintenanceStatus?.vehiclesInMaintenance)}
          icon={Wrench}
          tone="warning"
          href="/cars"
        />
        <KpiCard
          label="Moved today"
          value={formatNumber(movements?.todayMovements)}
          icon={ArrowRightLeft}
          tone="success"
          detail={`${formatNumber(movements?.thisWeekMovements)} this week`}
        />
      </KpiGrid>

      <WidgetGrid>
        <Widget
          title="Capacity"
          description={`${formatNumber(alerts?.nearFullLocations)} near full, ${formatNumber(alerts?.underutilizedLocations)} underused`}
        >
          <WidgetList
            empty="All locations are well used"
            rows={(alerts?.recommendations ?? []).map((item, index) => ({
              key: item.locationName ?? index,
              title: item.locationName,
              detail: item.type === "NEAR_FULL" ? "Near full" : "Underused",
              aside: `${formatNumber(item.currentOccupancy)} / ${formatNumber(item.capacity)}`,
              href: "/locations",
            }))}
          />
        </Widget>

        <Widget title="Vehicles by location">
          <CountBars
            counts={vehicles?.byLocation}
            labels="plain"
            empty="No vehicles in storage"
          />
        </Widget>

        <Widget title="Cars by status">
          <CountBars counts={vehicles?.byStatus} empty="No cars" />
        </Widget>

        <Widget title="Motorcycles by status">
          <CountBars
            counts={vehicles?.motorcyclesByStatus}
            empty="No motorcycles"
          />
        </Widget>

        <Widget title="Latest movements">
          <WidgetList
            empty="No vehicles moved yet"
            rows={(movements?.recentMovements ?? []).map((move, index) => ({
              key: move.movementId ?? index,
              title: `${move.fromLocation ?? "Outside"} → ${move.toLocation ?? "Outside"}`,
              detail: (
                <>
                  <span className="font-mono">{move.vinNumber}</span>
                  {move.movedBy && ` · ${move.movedBy}`}
                </>
              ),
              aside: (
                <span className="text-muted-foreground text-xs">
                  {formatRelative(move.movedAt)}
                </span>
              ),
              href: vehicleHref(move),
            }))}
          />
        </Widget>

        <Widget
          title="Time to sell"
          description="From purchase to sale, last 12 months"
        >
          <WidgetList
            empty="No sales yet"
            rows={[
              {
                key: "average",
                title: "Average",
                aside:
                  performance?.avgTurnoverDays === undefined
                    ? "No sales yet"
                    : plural(Math.round(performance.avgTurnoverDays), "day"),
              },
              {
                key: "fastest",
                title: "Fastest category",
                aside: enumLabel(performance?.fastestMovingCategory),
              },
              {
                key: "slowest",
                title: "Slowest category",
                aside: enumLabel(performance?.slowestMovingCategory),
              },
            ]}
          />
        </Widget>

        <NotificationsWidget data={data.notifications} />
      </WidgetGrid>
    </div>
  );
}
