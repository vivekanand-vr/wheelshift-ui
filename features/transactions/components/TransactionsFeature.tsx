"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeftRight, Paperclip, Plus } from "lucide-react";
import { Container, PageHeader } from "@/components/common";
import { DataTable, FilterBar, type Column } from "@/components/data";
import { Button } from "@/components/ui/button";
import { VehicleSummaryCell } from "@/features/vehicles/components/VehicleCell";
import { useListParams } from "@/hooks/useListParams";
import { PAYMENT_METHODS } from "@/lib/constants";
import { EMPTY, enumLabel, formatDate } from "@/lib/format";
import { Can } from "@/lib/rbac";
import { useTransactions, type Transaction } from "../api";
import { quickPeriods, TRANSACTION_TYPES } from "../utils";
import { Amount } from "./Amount";
import { TransactionFormDialog } from "./TransactionFormDialog";
import { nameOfPeriod, TransactionSummary } from "./TransactionSummary";

const COLUMNS: Column<Transaction>[] = [
  {
    key: "date",
    header: "Date",
    sortField: "transactionDate",
    cell: ({ transactionDate }) => (
      <span className="whitespace-nowrap">{formatDate(transactionDate)}</span>
    ),
  },
  {
    key: "type",
    header: "Type",
    sortField: "transactionType",
    cell: ({ transactionType }) => (
      <span className="font-medium">{enumLabel(transactionType)}</span>
    ),
  },
  {
    key: "vehicle",
    header: "Vehicle",
    className: "hidden md:table-cell",
    cell: ({ vehicle }) =>
      vehicle ? (
        <VehicleSummaryCell vehicle={vehicle} />
      ) : (
        <span className="text-muted-foreground">General</span>
      ),
  },
  {
    key: "details",
    header: "Vendor or description",
    className: "hidden lg:table-cell",
    cell: ({ vendorName, description }) => (
      <div className="max-w-64 truncate">
        {vendorName || description || EMPTY}
      </div>
    ),
  },
  {
    key: "method",
    header: "Method",
    sortField: "paymentMethod",
    className: "hidden xl:table-cell",
    cell: ({ paymentMethod }) => enumLabel(paymentMethod),
  },
  {
    key: "amount",
    header: "Amount",
    sortField: "amount",
    align: "right",
    cell: ({ transactionType, amount }) => (
      <Amount type={transactionType} amount={amount} />
    ),
  },
  {
    key: "receipt",
    header: "Receipt",
    className: "hidden sm:table-cell",
    cell: ({ transactionFileIds, receiptUrl }) =>
      (!!transactionFileIds?.length || receiptUrl) && (
        <Paperclip
          className="text-muted-foreground h-4 w-4"
          aria-label="Has a receipt"
        />
      ),
  },
];

export function TransactionsFeature() {
  const router = useRouter();
  const [isAdding, setAdding] = useState(false);
  const params = useListParams([
    "transactionType",
    "paymentMethod",
    "startDate",
    "endDate",
  ]);
  const query = useTransactions(params.query);
  const { startDate, endDate } = params.filters;
  const period = { startDate, endDate };
  const chosen = nameOfPeriod(period);

  const addButton = (
    <Can permission="transactions:create">
      <Button onClick={() => setAdding(true)}>
        <Plus />
        New transaction
      </Button>
    </Can>
  );

  return (
    <Container className="space-y-4">
      <PageHeader
        title="Transactions"
        description="Money in and out"
        actions={addButton}
      />
      <div role="group" aria-label="Period" className="flex flex-wrap gap-2">
        {quickPeriods().map(({ label, period }) => (
          <Button
            key={label}
            size="sm"
            variant={label === chosen ? "secondary" : "outline"}
            aria-pressed={label === chosen}
            onClick={() =>
              params.setFilters({
                startDate: period.startDate,
                endDate: period.endDate,
              })
            }
          >
            {label}
          </Button>
        ))}
      </div>
      <TransactionSummary period={period} />
      <FilterBar
        params={params}
        filters={[
          {
            key: "transactionType",
            label: "Type",
            type: "select",
            options: TRANSACTION_TYPES,
          },
          {
            key: "paymentMethod",
            label: "Method",
            type: "select",
            options: PAYMENT_METHODS,
          },
          { key: "startDate", label: "From", type: "date", className: "w-40" },
          { key: "endDate", label: "To", type: "date", className: "w-40" },
        ]}
      />
      <DataTable
        columns={COLUMNS}
        query={query}
        params={params}
        rowKey={({ id }) => id}
        noun="transactions"
        empty={{
          icon: <ArrowLeftRight className="h-10 w-10" />,
          description:
            "Sales show here by themselves. Add repairs, rent and other costs.",
          action: addButton,
        }}
        onRowClick={({ id }) => router.push(`/transactions/${id}`)}
      />
      {isAdding && <TransactionFormDialog onClose={() => setAdding(false)} />}
    </Container>
  );
}
