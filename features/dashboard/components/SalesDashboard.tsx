import { CalendarCheck, Handshake, MessageSquare, Percent } from "lucide-react";
import { StatusBadge } from "@/components/common";
import { formatMoney, formatNumber, formatPercent } from "@/lib/format";
import type { SalesDashboardData } from "../types";
import { plural, vehicleHref, vehicleName } from "../utils";
import {
  CountBars,
  KpiCard,
  KpiGrid,
  MonthlyChart,
  NotificationsWidget,
  ProgressLine,
  Widget,
  WidgetEmpty,
  WidgetGrid,
  WidgetList,
} from "./widgets";

export function SalesDashboard({ data }: { data: SalesDashboardData }) {
  const {
    personalStats: stats,
    pipeline,
    performance,
    quickActions,
    availableInventory: stock,
  } = data;

  return (
    <div className="flex flex-col gap-5">
      <KpiGrid>
        <KpiCard
          label="Active leads"
          value={formatNumber(stats?.activeInquiries)}
          icon={MessageSquare}
          tone="info"
          detail={`Response rate ${formatPercent(stats?.conversionRate)}`}
          href="/leads?assignee=me"
        />
        <KpiCard
          label="Active reservations"
          value={formatNumber(stats?.activeReservations)}
          icon={CalendarCheck}
          tone="warning"
          href="/reservations"
        />
        <KpiCard
          label="Sales this month"
          value={formatNumber(stats?.salesThisMonth)}
          icon={Handshake}
          detail={`${formatMoney(performance?.avgSaleValue)} on average`}
          href="/sales?seller=me"
        />
        <KpiCard
          label="Commission this month"
          value={formatMoney(stats?.commissionEarned)}
          icon={Percent}
          tone="success"
          href="/sales?seller=me"
        />
      </KpiGrid>

      <WidgetGrid>
        <Widget title="To do">
          <WidgetList
            empty="Nothing to do"
            rows={[
              {
                key: "responses",
                title: "Leads waiting for a response",
                aside: formatNumber(quickActions?.pendingResponses),
                href: "/leads?assignee=me&status=OPEN",
              },
              {
                key: "today",
                title: "Follow-ups due today",
                detail: `${formatNumber(pipeline?.followUpThisWeek)} due by Sunday`,
                aside: formatNumber(pipeline?.followUpToday),
                href: "/leads?assignee=me&followUp=TODAY",
              },
              {
                key: "expiring",
                title: "Reservations expiring within 3 days",
                aside: formatNumber(quickActions?.expiringReservations),
                href: "/reservations?view=expiring",
              },
            ]}
          />
        </Widget>

        <Widget title="Monthly target">
          {performance?.monthlyTarget ? (
            <ProgressLine
              label="Monthly target"
              detail={`${formatNumber(performance.monthlySales)} of ${plural(performance.monthlyTarget, "sale")}`}
              percent={performance.targetProgress}
            />
          ) : (
            <WidgetEmpty>No target set</WidgetEmpty>
          )}
        </Widget>

        <Widget title="My leads by status">
          <CountBars
            counts={pipeline?.inquiriesByStatus}
            empty="You have no leads"
          />
        </Widget>

        <Widget title="My sales by month">
          <MonthlyChart months={performance?.salesTrend} measure="salesCount" />
        </Widget>

        <Widget
          title="Available vehicles"
          description={`${formatNumber(stock?.totalAvailable)} in total, ${formatNumber(stock?.newArrivals)} new in the last 30 days`}
        >
          <WidgetList
            empty="No vehicles available"
            rows={(stock?.featured ?? []).map((vehicle, index) => ({
              key: `${vehicle.vehicleType}-${vehicle.vehicleId ?? index}`,
              title: vehicleName(vehicle),
              detail: <StatusBadge status={vehicle.status} />,
              aside: formatMoney(vehicle.sellingPrice),
              href: vehicleHref(vehicle),
            }))}
          />
        </Widget>

        <NotificationsWidget data={data.notifications} />
      </WidgetGrid>
    </div>
  );
}
