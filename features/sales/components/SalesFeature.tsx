"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Handshake, IndianRupee, Percent, Plus } from "lucide-react";
import { Container, PageHeader } from "@/components/common";
import { DataTable, FilterBar, type Column } from "@/components/data";
import { Button } from "@/components/ui/button";
import { KpiCard } from "@/features/dashboard/components/widgets/KpiCard";
import { VehicleSummaryCell } from "@/features/vehicles/components/VehicleCell";
import { useEmployeeFilter } from "@/hooks/useEmployeeFilter";
import { useListParams } from "@/hooks/useListParams";
import { enumLabel, formatDate, formatMoney } from "@/lib/format";
import { Can, useCan } from "@/lib/rbac";
import { useSales, useSalesTotals, type Sale } from "../api";
import { periodOf } from "../utils";
import { SaleFormDialog } from "./SaleFormDialog";

const COLUMNS: Column<Sale>[] = [
  {
    key: "date",
    header: "Date",
    sortField: "saleDate",
    cell: ({ saleDate }) => (
      <span className="whitespace-nowrap">{formatDate(saleDate)}</span>
    ),
  },
  {
    key: "vehicle",
    header: "Vehicle",
    cell: ({ vehicle }) => <VehicleSummaryCell vehicle={vehicle} />,
  },
  {
    key: "client",
    header: "Client",
    sortField: "client.name",
    className: "hidden sm:table-cell",
    cell: ({ clientName }) => <span className="font-medium">{clientName}</span>,
  },
  {
    key: "seller",
    header: "Seller",
    sortField: "employee.name",
    className: "hidden lg:table-cell",
    cell: ({ employeeName }) => employeeName,
  },
  {
    key: "price",
    header: "Price",
    sortField: "salePrice",
    align: "right",
    cell: ({ salePrice }) => formatMoney(salePrice),
  },
  {
    key: "commission",
    header: "Commission",
    sortField: "totalCommission",
    align: "right",
    className: "hidden lg:table-cell",
    cell: ({ totalCommission }) => formatMoney(totalCommission),
  },
  {
    key: "payment",
    header: "Payment",
    className: "hidden xl:table-cell",
    cell: ({ paymentMethod }) => enumLabel(paymentMethod),
  },
];

export function SalesFeature() {
  const router = useRouter();
  const can = useCan();
  const [isAdding, setAdding] = useState(false);
  const employees = useEmployeeFilter("My sales");
  const params = useListParams(["seller", "startDate", "endDate"]);
  const { seller, ...rest } = params.query;
  const query = useSales({ ...rest, employeeId: employees.toId(seller) });

  // The API has no totals per seller
  const hasTotals = can("sales:totals") && !seller;
  const period = periodOf(rest.startDate, rest.endDate);
  const { data: totals } = useSalesTotals(period, hasTotals);
  const span = period ? "In the chosen period" : "Last 12 months";

  const addButton = (
    <Can permission="sales:create">
      <Button onClick={() => setAdding(true)}>
        <Plus />
        New sale
      </Button>
    </Can>
  );

  return (
    <Container className="space-y-4">
      <PageHeader
        title="Sales"
        description="Vehicles sold to clients"
        actions={addButton}
      />
      {hasTotals && (
        <div className="grid gap-4 sm:grid-cols-2">
          <KpiCard
            label="Revenue"
            value={formatMoney(totals?.revenue)}
            icon={IndianRupee}
            detail={span}
          />
          <KpiCard
            label="Commission"
            value={formatMoney(totals?.commission)}
            icon={Percent}
            detail={span}
          />
        </div>
      )}
      <FilterBar
        filters={[
          {
            key: "seller",
            label: "Seller",
            type: "select",
            options: employees.options,
          },
          {
            key: "startDate",
            label: "Sold from",
            type: "date",
            className: "w-40",
          },
          {
            key: "endDate",
            label: "Sold to",
            type: "date",
            className: "w-40",
          },
        ]}
        params={{
          ...params,
          // The API cannot combine them, so a new choice replaces the other one
          setFilters: (changes) =>
            params.setFilters({
              ...(changes.seller && {
                startDate: undefined,
                endDate: undefined,
              }),
              ...((changes.startDate || changes.endDate) && {
                seller: undefined,
              }),
              ...changes,
            }),
        }}
      />
      <DataTable
        columns={COLUMNS}
        query={query}
        params={params}
        rowKey={({ id }) => id}
        noun="sales"
        empty={{
          icon: <Handshake className="h-10 w-10" />,
          description: "Complete a reservation, or record a sale without one.",
          action: addButton,
        }}
        onRowClick={({ id }) => router.push(`/sales/${id}`)}
      />
      {isAdding && <SaleFormDialog onClose={() => setAdding(false)} />}
    </Container>
  );
}
