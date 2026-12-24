"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarCheck, Plus } from "lucide-react";
import {
  Container,
  LinkTabs,
  PageHeader,
  StatusBadge,
} from "@/components/common";
import { DataTable, type Column } from "@/components/data";
import { Button } from "@/components/ui/button";
import { VehicleSummaryCell } from "@/features/vehicles/components/VehicleCell";
import { useListParams } from "@/hooks/useListParams";
import { formatDate, formatMoney } from "@/lib/format";
import { Can } from "@/lib/rbac";
import { useReservations, type Reservation } from "../api";
import { toView, VIEWS, type ReservationView } from "../utils";
import { ReservationFormDialog } from "./ReservationFormDialog";
import { TimeLeft } from "./TimeLeft";

const EMPTY_TEXTS: Record<ReservationView, string> = {
  active: "Reserve an available vehicle for a client.",
  expiring: "No reservation ends within the next 3 days.",
  completed: "Reservations that became a sale will show here.",
  expired: "Reservations that ran out will show here.",
  cancelled: "Cancelled reservations will show here.",
};

const columnsOf = (isHolding: boolean): Column<Reservation>[] => [
  {
    key: "vehicle",
    header: "Vehicle",
    cell: ({ vehicle }) => <VehicleSummaryCell vehicle={vehicle} />,
  },
  {
    key: "client",
    header: "Client",
    sortField: "client.name",
    cell: ({ clientName }) => <span className="font-medium">{clientName}</span>,
  },
  {
    key: "deposit",
    header: "Deposit",
    sortField: "depositAmount",
    className: "hidden md:table-cell",
    cell: ({ depositAmount, depositPaid }) => (
      <>
        <div className="tabular-nums">{formatMoney(depositAmount)}</div>
        <div className="text-muted-foreground text-xs">
          {depositPaid ? "Paid" : "Unpaid"}
        </div>
      </>
    ),
  },
  {
    key: "reserved",
    header: "Reserved on",
    sortField: "reservationDate",
    className: "hidden lg:table-cell",
    cell: ({ reservationDate }) => (
      <span className="whitespace-nowrap">{formatDate(reservationDate)}</span>
    ),
  },
  {
    key: "expiry",
    header: isHolding ? "Expires in" : "Held until",
    sortField: "expiryDate",
    cell: (reservation) =>
      isHolding ? (
        <TimeLeft reservation={reservation} />
      ) : (
        <span className="whitespace-nowrap">
          {formatDate(reservation.expiryDate)}
        </span>
      ),
  },
  {
    key: "status",
    header: "Status",
    className: "hidden sm:table-cell",
    cell: ({ status }) => <StatusBadge status={status} />,
  },
];

export function ReservationsFeature() {
  const router = useRouter();
  const [isAdding, setAdding] = useState(false);
  const params = useListParams(["view"]);
  const { page, size, sort } = params.query;
  const view = toView(params.filters.view);
  const query = useReservations(view, { page, size, sort });

  const addButton = (
    <Can permission="reservations:write">
      <Button onClick={() => setAdding(true)}>
        <Plus />
        New reservation
      </Button>
    </Can>
  );

  return (
    <Container className="space-y-4">
      <PageHeader
        title="Reservations"
        description="Vehicles held for a client until the sale"
        actions={addButton}
      />
      <div className="overflow-x-auto">
        <LinkTabs
          label="Reservations by state"
          tabs={(Object.keys(VIEWS) as ReservationView[]).map((key) => ({
            href:
              key === "active" ? "/reservations" : `/reservations?view=${key}`,
            label: VIEWS[key],
            active: key === view,
          }))}
        />
      </div>
      <DataTable
        columns={columnsOf(view === "active" || view === "expiring")}
        query={query}
        // The tab is not a filter that could be cleared
        params={{ ...params, hasFilters: false }}
        rowKey={({ id }) => id}
        noun="reservations"
        empty={{
          icon: <CalendarCheck className="h-10 w-10" />,
          description: EMPTY_TEXTS[view],
          action: view === "active" && addButton,
        }}
        onRowClick={({ id }) => router.push(`/reservations/${id}`)}
      />
      {isAdding && <ReservationFormDialog onClose={() => setAdding(false)} />}
    </Container>
  );
}
