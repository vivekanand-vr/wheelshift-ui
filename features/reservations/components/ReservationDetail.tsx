"use client";

import { useState } from "react";
import {
  ActionBar,
  BackLink,
  ConfirmationDialog,
  Container,
  DateShortcuts,
  ErrorState,
  Facts,
  FileList,
  MaybeLink,
  Note,
  PageHeader,
  SectionCard,
  SplitLayout,
  StatusBadge,
} from "@/components/common";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ShareAccess } from "@/features/access-control/components/ShareAccess";
import { useClient } from "@/features/clients/api";
import { ClientCard } from "@/features/clients/components/ClientCard";
import { useSaleOf } from "@/features/sales/api";
import { SaleFormDialog } from "@/features/sales/components/SaleFormDialog";
import { VehicleCard } from "@/features/vehicles/components/VehicleCard";
import { summaryName, summaryOption, toFiles } from "@/features/vehicles/utils";
import { toastApiError } from "@/lib/api";
import { endOfDay } from "@/lib/fields";
import { formatDate, formatDateTime, formatMoney } from "@/lib/format";
import { useCan } from "@/lib/rbac";
import {
  useCancelReservation,
  useReservation,
  useSetDepositPaid,
  useUpdateReservation,
  type Reservation,
} from "../api";
import { isActive, laterDay } from "../utils";
import {
  EditReservationDialog,
  ReservationFormDialog,
} from "./ReservationFormDialog";
import { ReservationProgress } from "./ReservationProgress";
import { TimeLeft } from "./TimeLeft";

function ExpiryCard({ reservation }: { reservation: Reservation }) {
  const update = useUpdateReservation(reservation);
  const { expiryDate } = reservation;
  return (
    <SectionCard title="Expires in">
      <div className="text-sm">
        <TimeLeft reservation={reservation} />
        <p className="text-muted-foreground">{formatDateTime(expiryDate)}</p>
      </div>
      {reservation.allowedActions?.includes("EDIT") && (
        <DateShortcuts
          disabled={update.isPending}
          shortcuts={[
            { label: "3 days longer", date: laterDay(expiryDate, 3) },
            { label: "1 week longer", date: laterDay(expiryDate, 7) },
          ]}
          onSelect={(date) =>
            update.mutate(
              { expiryDate: endOfDay(date) },
              {
                onError: (error) =>
                  toastApiError(error, "Could not change the date"),
              }
            )
          }
        />
      )}
    </SectionCard>
  );
}

/** What comes next, or why nothing does */
function noteOf(reservation: Reservation) {
  const { status, depositPaid, vehicle } = reservation;
  if (isActive(reservation))
    return depositPaid
      ? undefined
      : "The sale can be completed once the deposit is paid.";
  if (status === "FULFILLED") return "Completed: the vehicle was sold.";
  const ended = status === "EXPIRED" ? "Expired" : "Cancelled";
  return vehicle?.status === "AVAILABLE"
    ? `${ended}: the vehicle is available again.`
    : `${ended}: this reservation no longer holds the vehicle.`;
}

export function ReservationDetail({ id }: { id: number }) {
  const can = useCan();
  const { data: reservation, error, refetch } = useReservation(id);
  const setPaid = useSetDepositPaid(id);
  const cancel = useCancelReservation(id);
  const sale = useSaleOf(
    reservation,
    reservation?.status === "FULFILLED" && can("sales:read")
  );
  const [dialog, setDialog] = useState<"edit" | "sell" | "cancel" | "again">();
  const close = () => setDialog(undefined);

  const vehicle = summaryOption(reservation?.vehicle);
  const hasEnded =
    reservation?.status === "EXPIRED" || reservation?.status === "CANCELLED";
  const mayReserveAgain =
    hasEnded &&
    reservation.vehicle?.status === "AVAILABLE" &&
    can("reservations:write");
  // An inactive client cannot be chosen again
  const { data: client } = useClient(
    reservation?.clientId ?? 0,
    mayReserveAgain
  );

  if (!reservation) {
    return (
      <Container>
        <BackLink href="/reservations" label="Reservations" />
        {error ? (
          <ErrorState
            error={error}
            noun="this reservation"
            onRetry={() => refetch()}
          />
        ) : (
          <Skeleton className="h-96" />
        )}
      </Container>
    );
  }

  const files = toFiles(
    reservation.reservationDocumentIds,
    reservation.reservationDocumentUrls
  );

  return (
    <Container>
      <PageHeader
        back={{ href: "/reservations", label: "Reservations" }}
        title={summaryName(reservation.vehicle)}
        meta={
          <>
            <StatusBadge status={reservation.status} />
            <span>Reserved for {reservation.clientName}</span>
          </>
        }
        actions={
          <>
            <ActionBar
              allowedActions={reservation.allowedActions}
              disabled={setPaid.isPending}
              labels={{
                CONVERT_TO_SALE: "Complete sale",
                CANCEL: "Cancel reservation",
              }}
              handlers={{
                CONVERT_TO_SALE: () => setDialog("sell"),
                MARK_DEPOSIT_PAID: () => setPaid.mutate(true),
                MARK_DEPOSIT_UNPAID: () => setPaid.mutate(false),
                EDIT: () => setDialog("edit"),
                CANCEL: () => setDialog("cancel"),
              }}
            >
              <ShareAccess type="RESERVATION" id={id} />
            </ActionBar>
            {mayReserveAgain && (
              <Button onClick={() => setDialog("again")}>Reserve again</Button>
            )}
          </>
        }
      />
      {(noteOf(reservation) || sale) && (
        <Note>
          {noteOf(reservation)}{" "}
          {sale && (
            <MaybeLink
              href={`/sales/${sale.id}`}
              className="text-link inline rounded-sm font-medium underline underline-offset-4"
            >
              Open the sale
            </MaybeLink>
          )}
        </Note>
      )}

      <SplitLayout
        aside={
          <>
            {isActive(reservation) && <ExpiryCard reservation={reservation} />}
            <ClientCard
              id={reservation.clientId}
              name={reservation.clientName}
              email={reservation.clientEmail}
            />
            <VehicleCard vehicle={reservation.vehicle} />
          </>
        }
      >
        <SectionCard title="Progress">
          <ReservationProgress reservation={reservation} />
          <Facts
            items={[
              {
                label: "Deposit",
                value: `${formatMoney(reservation.depositAmount)}, ${reservation.depositPaid ? "paid" : "unpaid"}`,
              },
              {
                label: "Reserved on",
                value: formatDate(reservation.reservationDate),
              },
              {
                label: "Held until",
                value: formatDate(reservation.expiryDate),
              },
            ]}
          />
        </SectionCard>
        <SectionCard title="Notes">
          {reservation.notes ? (
            <p className="max-w-prose text-sm break-words whitespace-pre-line">
              {reservation.notes}
            </p>
          ) : (
            <p className="text-muted-foreground text-sm">No notes</p>
          )}
        </SectionCard>
        {files.length > 0 && (
          <SectionCard title="Documents" flush>
            <FileList files={files} />
          </SectionCard>
        )}
      </SplitLayout>

      {dialog === "edit" && (
        <EditReservationDialog reservation={reservation} onClose={close} />
      )}
      {dialog === "sell" && (
        <SaleFormDialog reservation={reservation} onClose={close} />
      )}
      {dialog === "again" && (
        <ReservationFormDialog
          vehicle={vehicle}
          client={client?.status === "ACTIVE" ? client : undefined}
          onClose={close}
        />
      )}
      <ConfirmationDialog
        open={dialog === "cancel"}
        onClose={close}
        title="Cancel this reservation?"
        description={`The vehicle becomes available to others. This cannot be undone.${
          reservation.depositPaid
            ? ` The deposit of ${formatMoney(reservation.depositAmount)} is marked paid: pay it back separately.`
            : ""
        }`}
        confirmText="Cancel reservation"
        cancelText="Keep it"
        isLoading={cancel.isPending}
        onConfirm={async () => {
          await cancel.mutateAsync().catch(() => {}); // see the toast
          close();
        }}
      />
    </Container>
  );
}
