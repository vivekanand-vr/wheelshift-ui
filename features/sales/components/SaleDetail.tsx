"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import {
  BackLink,
  ConfirmationDialog,
  Container,
  ErrorState,
  Facts,
  FileList,
  PageHeader,
  SectionCard,
  SplitLayout,
} from "@/components/common";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ShareAccess } from "@/features/access-control/components/ShareAccess";
import { ClientCard } from "@/features/clients/components/ClientCard";
import { WidgetList } from "@/features/dashboard/components/widgets/Widget";
import { VehicleCard } from "@/features/vehicles/components/VehicleCard";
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
    <SectionCard title="Ledger">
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
    </SectionCard>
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
    <Container>
      <PageHeader
        back={{ href: "/sales", label: "Sales" }}
        title={summaryName(sale.vehicle)}
        description={`Sold to ${sale.clientName} on ${formatDate(sale.saleDate)}`}
        actions={
          <>
            {sale.allowedActions?.includes("EDIT") && (
              <Button variant="outline" onClick={() => setDialog("edit")}>
                <Pencil />
                Edit
              </Button>
            )}
            <ShareAccess type="SALE" id={id} />
            {can("sales:delete") && (
              <Button
                variant="destructive-outline"
                onClick={() => setDialog("delete")}
              >
                <Trash2 />
                Delete
              </Button>
            )}
          </>
        }
      />

      <SplitLayout
        aside={
          <>
            <ClientCard
              id={sale.clientId}
              name={sale.clientName}
              email={sale.clientEmail}
            />
            <VehicleCard vehicle={sale.vehicle} />
            {can("transactions:read") && <LedgerCard id={id} />}
          </>
        }
      >
        <SectionCard title="Price">
          <div>
            <p className="text-3xl font-semibold tracking-tight tabular-nums">
              {formatMoney(sale.salePrice)}
            </p>
            <p className="text-muted-foreground mt-1 text-xs font-medium">
              Sale price
            </p>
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
        </SectionCard>
        <SectionCard title="Documents" flush>
          {files.length > 0 ? (
            <FileList files={files} />
          ) : (
            <p className="text-muted-foreground px-5 py-4 text-sm">
              No documents
            </p>
          )}
        </SectionCard>
      </SplitLayout>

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
