"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink, Pencil, Trash2 } from "lucide-react";
import {
  BackLink,
  ConfirmationDialog,
  Container,
  ErrorState,
  Facts,
  FileList,
  MaybeLink,
  Note,
  PageHeader,
  SectionCard,
  SplitLayout,
} from "@/components/common";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ShareAccess } from "@/features/access-control/components/ShareAccess";
import { VehicleCard } from "@/features/vehicles/components/VehicleCard";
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
    <Container>
      <PageHeader
        back={{ href: "/transactions", label: "Transactions" }}
        title={enumLabel(transactionType)}
        description={formatDate(transaction.transactionDate)}
        actions={
          <>
            {transaction.allowedActions?.includes("EDIT") && (
              <Button variant="outline" onClick={() => setDialog("edit")}>
                <Pencil />
                Edit
              </Button>
            )}
            <ShareAccess type="TRANSACTION" id={id} />
            {/* The API would delete a locked row as well */}
            {!locked && can("transactions:delete") && (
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
      {locked && (
        <Note>
          {saleId ? `Created by sale #${saleId}.` : "Created by a sale."} It
          changes only with the sale.{" "}
          {saleId && (
            <MaybeLink
              href={`/sales/${saleId}`}
              className="text-link inline rounded-sm font-medium underline underline-offset-4"
            >
              Open the sale
            </MaybeLink>
          )}
        </Note>
      )}

      <SplitLayout
        aside={
          transaction.vehicle ? (
            <VehicleCard vehicle={transaction.vehicle} />
          ) : (
            <SectionCard title="Vehicle">
              <p className="text-muted-foreground text-sm">
                General: it belongs to no vehicle.
              </p>
            </SectionCard>
          )
        }
      >
        <SectionCard title="Details">
          <div>
            <Amount
              type={transactionType}
              amount={amount}
              className="text-3xl font-semibold tracking-tight"
            />
            <p className="text-muted-foreground mt-1 text-xs font-medium">
              Amount
            </p>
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
          <div className="space-y-1">
            <p className="text-muted-foreground text-xs font-medium">
              Description
            </p>
            <p className="max-w-prose text-sm break-words whitespace-pre-line">
              {transaction.description || EMPTY}
            </p>
          </div>
        </SectionCard>
        <SectionCard title="Receipts" flush>
          <div className="divide-y">
            {files.length > 0 && <FileList files={files} />}
            {receiptLink && (
              <a
                href={receiptLink}
                target="_blank"
                rel="noreferrer"
                className="hover:bg-accent flex items-center gap-3 px-5 py-3 text-sm font-medium transition-colors"
              >
                <ExternalLink className="text-link size-5" />
                Linked receipt
              </a>
            )}
            {files.length === 0 && !receiptLink && (
              <p className="text-muted-foreground px-5 py-4 text-sm">
                No receipts
              </p>
            )}
          </div>
        </SectionCard>
      </SplitLayout>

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
