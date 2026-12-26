import {
  AlertTriangle,
  CalendarCheck,
  Car,
  IndianRupee,
  MessageSquare,
} from "lucide-react";
import { formatMoney, formatNumber, formatRelative } from "@/lib/format";
import type { AdminDashboardData } from "../types";
import { plural, vehicleHref, vehicleName } from "../utils";
import { MaybeLink } from "@/components/common/MaybeLink";
import {
  CountBars,
  KpiCard,
  KpiGrid,
  MonthlyChart,
  NotificationsWidget,
  Widget,
  WidgetGrid,
  WidgetList,
} from "./widgets";

function AlertStrip({ alerts }: { alerts: AdminDashboardData["alerts"] }) {
  const items = [
    {
      count: alerts?.expiringReservations,
      text: plural(alerts?.expiringReservations, "reservation"),
      suffix: "expiring within 3 days",
      href: "/reservations?view=expiring",
    },
    {
      count: alerts?.inspectionsDue,
      text: plural(alerts?.inspectionsDue, "vehicle"),
      suffix: "due for inspection",
      href: "/inspections/queue",
    },
    {
      count: alerts?.locationCapacityWarnings,
      text: plural(alerts?.locationCapacityWarnings, "location"),
      suffix: "almost full",
      href: "/locations",
    },
  ].filter((item) => item.count);

  if (items.length === 0) return null;

  return (
    <div className="border-warning/25 bg-warning-soft flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg border px-4 py-2 text-sm">
      <AlertTriangle className="text-warning size-4" aria-hidden />
      {items.map((item) => (
        <MaybeLink
          key={item.href}
          href={item.href}
          className="rounded-sm px-2 py-1"
        >
          <span className="font-medium">{item.text}</span> {item.suffix}
        </MaybeLink>
      ))}
    </div>
  );
}

export function AdminDashboard({ data }: { data: AdminDashboardData }) {
  const { overview, revenue, inventory } = data;

  return (
    <div className="flex flex-col gap-5">
      <AlertStrip alerts={data.alerts} />

      <KpiGrid>
        <KpiCard
          label="Available vehicles"
          value={formatNumber(overview?.availableVehicles)}
          icon={Car}
          detail={`${plural(overview?.availableCars, "car")}, ${plural(overview?.availableMotorcycles, "motorcycle")}`}
          href="/cars"
        />
        <KpiCard
          label="Active leads"
          value={formatNumber(overview?.activeInquiries)}
          icon={MessageSquare}
          tone="info"
          href="/leads"
        />
        <KpiCard
          label="Active reservations"
          value={formatNumber(overview?.activeReservations)}
          icon={CalendarCheck}
          tone="warning"
          href="/reservations"
        />
        <KpiCard
          label="Revenue this month"
          value={formatMoney(revenue?.monthlyRevenue)}
          icon={IndianRupee}
          tone="success"
          detail={plural(overview?.soldCarsThisMonth, "sale")}
          href="/sales"
        />
      </KpiGrid>

      <Widget
        title="Revenue by month"
        description={`${formatMoney(revenue?.ytdRevenue)} this year, ${formatMoney(revenue?.averageSalePrice)} per sale on average`}
      >
        <MonthlyChart months={revenue?.revenueTrend} measure="revenue" />
      </Widget>

      <WidgetGrid>
        <Widget
          title="Cars by status"
          description={`Listed value of all vehicles ${formatMoney(inventory?.totalValue)}`}
        >
          <CountBars counts={inventory?.byStatus} empty="No cars" />
        </Widget>

        <Widget title="Motorcycles by status">
          <CountBars
            counts={inventory?.motorcyclesByStatus}
            empty="No motorcycles"
          />
        </Widget>

        <Widget
          title="In stock over 60 days"
          description={`Average age ${plural(inventory?.avgAge === undefined ? undefined : Math.round(inventory.avgAge), "day")}`}
        >
          <WidgetList
            empty="No vehicle has been in stock that long"
            rows={(inventory?.agingInventory ?? []).map((vehicle, index) => ({
              key: `${vehicle.vehicleType}-${vehicle.vehicleId ?? index}`,
              title: vehicleName(vehicle),
              detail:
                vehicle.purchasePrice !== undefined &&
                `Bought for ${formatMoney(vehicle.purchasePrice)}`,
              aside: plural(vehicle.daysInInventory, "day"),
              href: vehicleHref(vehicle),
            }))}
          />
        </Widget>

        <Widget title="Top sellers this month">
          <WidgetList
            empty="No sales this month"
            rows={(data.topEmployees ?? []).map((employee, index) => ({
              key: employee.employeeId ?? index,
              title: employee.employeeName,
              detail: plural(employee.salesCount, "sale"),
              aside: formatMoney(employee.totalRevenue),
              href: "/employees",
            }))}
          />
        </Widget>

        <Widget title="Recent sales">
          <WidgetList
            empty="No sales yet"
            rows={(data.recentActivities ?? []).map((sale, index) => ({
              key: sale.id ?? index,
              title: sale.description,
              detail: [sale.performedBy, formatRelative(sale.timestamp)]
                .filter(Boolean)
                .join(" · "),
              aside: formatMoney(sale.amount),
              href: sale.entityId ? `/sales/${sale.entityId}` : "/sales",
            }))}
          />
        </Widget>

        <NotificationsWidget data={data.notifications} />
      </WidgetGrid>
    </div>
  );
}
