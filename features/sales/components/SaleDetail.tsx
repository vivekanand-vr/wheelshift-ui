"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  BackLink,
  ConfirmationDialog,
  Container,
  ErrorState,
  FileList,
  SideCard,
} from "@/components/common";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ShareAccess } from "@/features/access-control/components/ShareAccess";
import { ClientCard } from "@/features/clients/components/ClientCard";
import { WidgetList } from "@/features/dashboard/components/widgets/Widget";
import { VehicleCard } from "@/features/vehicles/components/VehicleCard";
import { Facts } from "@/features/vehicles/components/VehicleTabs";
import { summaryName, toFiles } from "@/features/vehicles/utils";
import {
  enumLabel,
  formatDate,
  formatMoney,
  formatPercent,
} from "@/lib/format";
import { useCan } from "@/lib/rbac";
import { useDeleteSale, useSale, useSaleLedger } from "../api";
import { EditSaleDialog } from "./SaleFormDialog";
import { SaleSummary } from "./SaleSummary";

function LedgerCard({ id }: { id: number }) {
  const { data, error, refetch } = useSaleLedger(id, true);
  return (
    <SideCard title="Ledger">
      {error ? (
        <ErrorState error={error} noun="the ledger" onRetry={() => refetch()} />
      ) : !data ? (
        <Skeleton className="h-12" />
      ) : (
        <WidgetList
          empty="No ledger row"
          rows={data.content.map((row) => ({
            key: row.id,
            href: `/transactions/${row.id}`,
            title: enumLabel(row.transactionType),
            detail: [
              formatDate(row.transactionDate),
              row.paymentMethod && enumLabel(row.paymentMethod),
            ]
              .filter(Boolean)
              .join(", "),
            aside: formatMoney(row.amount),
          }))}
        />
      )}
    </SideCard>
  );
}

export function SaleDetail({ id }: { id: number }) {
  const router = useRouter();
  const can = useCan();
  const { data: sale, error, refetch } = useSale(id);
  const remove = useDeleteSale(id);
  const [dialog, setDialog] = useState<"edit" | "delete">();
  const close = () => setDialog(undefined);

  if (!sale) {
    return (
      <Container>
        <BackLink href="/sales" label="Sales" />
        {error ? (
          <ErrorState
            error={error}
            noun="this sale"
            onRetry={() => refetch()}
          />
        ) : (
          <Skeleton className="h-96" />
        )}
      </Container>
    );
  }

  const files = toFiles(sale.saleDocumentIds, sale.saleDocumentUrls);

  return (
    <Container className="space-y-6">
      <div>
        <BackLink href="/sales" label="Sales" />
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              {summaryName(sale.vehicle)}
            </h1>
            <p className="text-muted-foreground mt-2 text-sm">
              Sold to {sale.clientName} on {formatDate(sale.saleDate)}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {sale.allowedActions?.includes("EDIT") && (
              <Button variant="outline" onClick={() => setDialog("edit")}>
                Edit
              </Button>
            )}
            <ShareAccess type="SALE" id={id} />
            {can("sales:delete") && (
              <Button variant="destructive" onClick={() => setDialog("delete")}>
                Delete
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          <Card className="gap-5 p-5">
            <div>
              <p className="text-3xl font-semibold tabular-nums">
                {formatMoney(sale.salePrice)}
              </p>
              <p className="text-muted-foreground text-xs">Sale price</p>
            </div>
            <SaleSummary
              price={sale.salePrice}
              rate={sale.commissionRate}
              listed={sale.vehicle?.sellingPrice}
            />
            <Facts
              items={[
                { label: "Seller", value: sale.employeeName },
                {
                  label: "Commission rate",
                  value: formatPercent(sale.commissionRate),
                },
                {
                  label: "Payment method",
                  value: enumLabel(sale.paymentMethod),
                },
              ]}
            />
          </Card>
          <Card className="gap-0 overflow-hidden p-0">
            <h2 className="px-5 py-4 font-semibold">Documents</h2>
            <div className="border-t">
              {files.length > 0 ? (
                <FileList files={files} />
              ) : (
                <p className="text-muted-foreground px-5 py-4 text-sm">
                  No documents
                </p>
              )}
            </div>
          </Card>
        </div>
        <div className="space-y-4">
          <ClientCard
            id={sale.clientId}
            name={sale.clientName}
            email={sale.clientEmail}
          />
          <VehicleCard vehicle={sale.vehicle} />
          {can("transactions:read") && <LedgerCard id={id} />}
        </div>
      </div>

      {dialog === "edit" && <EditSaleDialog sale={sale} onClose={close} />}
      <ConfirmationDialog
        open={dialog === "delete"}
        onClose={close}
        title="Delete this sale?"
        description="The vehicle returns to stock, its reservation is cancelled and the ledger row of the sale is removed. This cannot be undone. It is refused when a refund, fee or other transaction was recorded for the vehicle after the sale."
        confirmText="Delete sale"
        isLoading={remove.isPending}
        onConfirm={async () => {
          try {
            await remove.mutateAsync();
            router.replace("/sales");
          } catch {
            close(); // the reason is in the toast
          }
        }}
      />
    </Container>
  );
}
