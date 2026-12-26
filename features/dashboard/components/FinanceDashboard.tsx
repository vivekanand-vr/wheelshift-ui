import { PiggyBank, Receipt, TrendingDown, TrendingUp } from "lucide-react";
import {
  enumLabel,
  formatDate,
  formatMoney,
  formatNumber,
  formatPercent,
} from "@/lib/format";
import type { FinanceDashboardData } from "../types";
import { vehicleHref, vehicleName } from "../utils";
import {
  KpiCard,
  KpiGrid,
  NotificationsWidget,
  ProgressLine,
  Widget,
  WidgetEmpty,
  WidgetGrid,
  WidgetList,
} from "./widgets";

export function FinanceDashboard({ data }: { data: FinanceDashboardData }) {
  const {
    financialOverview: overview,
    transactions,
    profitability,
    budgetTracking: budget,
  } = data;

  return (
    <div className="flex flex-col gap-5">
      <KpiGrid>
        <KpiCard
          label="Revenue, all time"
          value={formatMoney(overview?.totalRevenue)}
          icon={TrendingUp}
          tone="success"
          href="/transactions?transactionType=SALE"
        />
        <KpiCard
          label="Expenses, all time"
          value={formatMoney(overview?.totalExpenses)}
          icon={TrendingDown}
          tone="danger"
          detail="Purchases and repairs"
          href="/transactions"
        />
        <KpiCard
          label="Net profit, all time"
          value={formatMoney(overview?.netProfit)}
          icon={PiggyBank}
          detail={`Margin ${formatPercent(overview?.profitMargin)}`}
        />
        <KpiCard
          label="Unpaid deposits"
          value={formatNumber(data.aging?.pendingDeposits)}
          icon={Receipt}
          tone="warning"
          detail="On active reservations"
          href="/reservations"
        />
      </KpiGrid>

      <WidgetGrid>
        <Widget
          title="Latest transactions"
          description={`${formatNumber(transactions?.completedThisMonth)} this month`}
        >
          <WidgetList
            empty="No transactions yet"
            rows={(transactions?.recentTransactions ?? []).map(
              (transaction, index) => ({
                key: transaction.transactionId ?? index,
                title:
                  transaction.description ??
                  enumLabel(transaction.transactionType),
                detail: `${enumLabel(transaction.transactionType)} · ${formatDate(transaction.transactionDate)}`,
                aside: formatMoney(transaction.amount),
                href: transaction.transactionId
                  ? `/transactions/${transaction.transactionId}`
                  : "/transactions",
              })
            )}
          />
        </Widget>

        <Widget title="Budget">
          {budget?.totalBudget ? (
            <ProgressLine
              label="Budget used"
              detail={`${formatMoney(budget.spent)} of ${formatMoney(budget.totalBudget)}`}
              percent={budget.utilizationRate}
            />
          ) : (
            <WidgetEmpty>
              No budget set. Spent so far: {formatMoney(budget?.spent)}
            </WidgetEmpty>
          )}
        </Widget>

        <Widget title="Profitability">
          <WidgetList
            empty="No sales yet"
            rows={[
              {
                key: "profit",
                title: "Average profit per vehicle",
                aside: formatMoney(profitability?.avgProfitPerVehicle),
              },
              {
                key: "margin",
                title: "Average margin",
                aside: formatPercent(profitability?.avgMargin),
              },
              {
                key: "category",
                title: "Best body type",
                aside: enumLabel(profitability?.bestPerformingCategory),
              },
            ]}
          />
        </Widget>

        <Widget title="Vehicles sold">
          <WidgetList
            empty="No vehicles sold yet"
            rows={(profitability?.vehicleProfitability ?? []).map(
              (vehicle, index) => ({
                key: index,
                title: vehicleName(vehicle),
                // Only administrators get the profit
                detail:
                  vehicle.profit !== undefined &&
                  `Profit ${formatMoney(vehicle.profit)} (${formatPercent(vehicle.margin)})`,
                aside: formatMoney(vehicle.sellingPrice),
                href: vehicleHref(vehicle),
              })
            )}
          />
        </Widget>

        <NotificationsWidget data={data.notifications} />
      </WidgetGrid>
    </div>
  );
}
