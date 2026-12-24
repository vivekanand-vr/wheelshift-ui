"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink, Lock } from "lucide-react";
import {
  BackLink,
  ConfirmationDialog,
  Container,
  ErrorState,
  FileList,
  MaybeLink,
  SideCard,
} from "@/components/common";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ShareAccess } from "@/features/access-control/components/ShareAccess";
import { VehicleCard } from "@/features/vehicles/components/VehicleCard";
import { Facts } from "@/features/vehicles/components/VehicleTabs";
import { toFiles } from "@/features/vehicles/utils";
import { EMPTY, enumLabel, formatDate } from "@/lib/format";
import { useCan } from "@/lib/rbac";
import { useDeleteTransaction, useTransaction } from "../api";
import { isLocked, webLink } from "../utils";
import { Amount } from "./Amount";
import { TransactionFormDialog } from "./TransactionFormDialog";

export function TransactionDetail({ id }: { id: number }) {
  const router = useRouter();
  const can = useCan();
  const { data: transaction, error, refetch } = useTransaction(id);
  const remove = useDeleteTransaction(id);
  const [dialog, setDialog] = useState<"edit" | "delete">();
  const close = () => setDialog(undefined);

  if (!transaction) {
    return (
      <Container>
        <BackLink href="/transactions" label="Transactions" />
        {error ? (
          <ErrorState
            error={error}
            noun="this transaction"
            onRetry={() => refetch()}
          />
        ) : (
          <Skeleton className="h-96" />
        )}
      </Container>
    );
  }

  const { transactionType, amount, saleId } = transaction;
  const locked = isLocked(transaction);
  const files = toFiles(
    transaction.transactionFileIds,
    transaction.transactionFileUrls
  );
  const receiptLink = webLink(transaction.receiptUrl);

  return (
    <Container className="space-y-6">
      <div>
        <BackLink href="/transactions" label="Transactions" />
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              {enumLabel(transactionType)}
            </h1>
            <p className="text-muted-foreground mt-2 text-sm">
              {formatDate(transaction.transactionDate)}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {transaction.allowedActions?.includes("EDIT") && (
              <Button variant="outline" onClick={() => setDialog("edit")}>
                Edit
              </Button>
            )}
            <ShareAccess type="TRANSACTION" id={id} />
            {/* The API would delete a locked row as well */}
            {!locked && can("transactions:delete") && (
              <Button variant="destructive" onClick={() => setDialog("delete")}>
                Delete
              </Button>
            )}
          </div>
        </div>
        {locked && (
          <div className="text-muted-foreground mt-3 flex flex-wrap items-center gap-2 text-sm">
            <Lock className="h-4 w-4" aria-hidden />
            {saleId ? `Created by sale #${saleId}.` : "Created by a sale."} It
            changes only with the sale.
            {saleId && (
              <MaybeLink
                href={`/sales/${saleId}`}
                className="text-foreground rounded-sm underline underline-offset-4"
              >
                Open the sale
              </MaybeLink>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          <Card className="gap-5 p-5">
            <div>
              <Amount
                type={transactionType}
                amount={amount}
                className="text-3xl font-semibold"
              />
              <p className="text-muted-foreground text-xs">Amount</p>
            </div>
            <Facts
              items={[
                { label: "Vendor", value: transaction.vendorName || EMPTY },
                {
                  label: "Payment method",
                  value: enumLabel(transaction.paymentMethod),
                },
                {
                  label: "Recorded on",
                  value: formatDate(transaction.createdAt),
                },
              ]}
            />
            <div>
              <p className="text-muted-foreground text-xs">Description</p>
              <p className="text-sm break-words whitespace-pre-line">
                {transaction.description || EMPTY}
              </p>
            </div>
          </Card>
          <Card className="gap-0 overflow-hidden p-0">
            <h2 className="px-5 py-4 font-semibold">Receipts</h2>
            <div className="divide-y border-t">
              {files.length > 0 && <FileList files={files} />}
              {receiptLink && (
                <a
                  href={receiptLink}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:bg-accent flex items-center gap-3 px-5 py-3 text-sm font-medium"
                >
                  <ExternalLink className="text-muted-foreground h-5 w-5" />
                  Linked receipt
                </a>
              )}
              {files.length === 0 && !receiptLink && (
                <p className="text-muted-foreground px-5 py-4 text-sm">
                  No receipts
                </p>
              )}
            </div>
          </Card>
        </div>
        {transaction.vehicle ? (
          <VehicleCard vehicle={transaction.vehicle} />
        ) : (
          <SideCard title="Vehicle">
            <p className="text-muted-foreground text-sm">
              General: it belongs to no vehicle.
            </p>
          </SideCard>
        )}
      </div>

      {dialog === "edit" && (
        <TransactionFormDialog transaction={transaction} onClose={close} />
      )}
      <ConfirmationDialog
        open={dialog === "delete"}
        onClose={close}
        title="Delete this transaction?"
        description="It is removed from the ledger and from all totals. This cannot be undone."
        confirmText="Delete transaction"
        isLoading={remove.isPending}
        onConfirm={async () => {
          try {
            await remove.mutateAsync();
            router.replace("/transactions");
          } catch {
            close(); // the reason is in the toast
          }
        }}
      />
    </Container>
  );
}
