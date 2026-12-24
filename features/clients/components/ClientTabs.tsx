"use client";

import type { ReactNode } from "react";
import { ErrorState, FileList, StatusBadge } from "@/components/common";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  WidgetList,
  type WidgetRow,
} from "@/features/dashboard/components/widgets/Widget";
import { useLeads } from "@/features/leads/api";
import { Quiet } from "@/features/vehicles/components/VehicleTabs";
import { summaryName } from "@/features/vehicles/utils";
import {
  enumLabel,
  formatDate,
  formatDateTime,
  formatMoney,
} from "@/lib/format";
import type { Page } from "@/types";
import {
  useClientRecords,
  type Client,
  type ClientEvent,
  type ClientReservation,
  type ClientSale,
} from "../api";

interface RecordsProps<T> {
  query: { data?: Page<T>; error: unknown; refetch: () => void };
  noun: string;
  toRow: (record: T) => WidgetRow;
  footer?: ReactNode;
}

function Records<T>({ query, noun, toRow, footer }: RecordsProps<T>) {
  const { data, error, refetch } = query;
  if (error) {
    return <ErrorState error={error} noun={noun} onRetry={() => refetch()} />;
  }
  if (!data) return <Skeleton className="h-40" />;
  return (
    <Card className="p-5">
      <WidgetList rows={data.content.map(toRow)} empty={`No ${noun} yet`} />
      {data.totalElements > data.content.length && (
        <p className="text-muted-foreground text-xs">
          The latest {data.content.length} of {data.totalElements}
        </p>
      )}
      {footer}
    </Card>
  );
}

export function LeadsTab({ id }: { id: number }) {
  const query = useLeads({ clientId: String(id), page: 0, size: 100 });
  return (
    <Records
      query={query}
      noun="leads"
      toRow={(lead) => ({
        key: lead.id,
        href: `/leads/${lead.id}`,
        title: summaryName(lead.vehicle),
        detail: [
          lead.inquiryType && enumLabel(lead.inquiryType),
          formatDate(lead.createdAt),
          lead.assignedEmployeeName ?? "Unassigned",
        ]
          .filter(Boolean)
          .join(", "),
        aside: <StatusBadge status={lead.status} />,
      })}
    />
  );
}

export function ReservationsTab({ id }: { id: number }) {
  const query = useClientRecords<ClientReservation>(
    id,
    "reservations",
    "reservationDate"
  );
  return (
    <Records
      query={query}
      noun="reservations"
      toRow={(reservation) => ({
        key: reservation.id,
        href: `/reservations/${reservation.id}`,
        title: summaryName(reservation.vehicle),
        detail: `${formatDate(reservation.reservationDate)}, deposit ${formatMoney(reservation.depositAmount)}`,
        aside: <StatusBadge status={reservation.status} />,
      })}
    />
  );
}

export function PurchasesTab({ id }: { id: number }) {
  const query = useClientRecords<ClientSale>(id, "sales", "saleDate");
  return (
    <Records
      query={query}
      noun="purchases"
      toRow={(sale) => ({
        key: sale.id,
        href: `/sales/${sale.id}`,
        title: summaryName(sale.vehicle),
        detail: `${formatDate(sale.saleDate)}, sold by ${sale.employeeName}`,
        aside: formatMoney(sale.salePrice),
      })}
    />
  );
}

export function AppointmentsTab({ id }: { id: number }) {
  const query = useClientRecords<ClientEvent>(id, "events", "startTime");
  return (
    <Records
      query={query}
      noun="appointments"
      toRow={(event) => ({
        key: event.id,
        title: event.title ?? event.name,
        detail: formatDateTime(event.startTime),
        aside: event.type && enumLabel(event.type),
        href: `/calendar?event=${event.id}`,
      })}
    />
  );
}

export function ClientDocumentsTab({ client }: { client: Client }) {
  const files = (client.documentFileIds ?? []).map((fileId, index) => ({
    fileId,
    url: client.documentFileUrls?.[index],
  }));
  return files.length === 0 ? (
    <Quiet>No documents. Add them with Edit.</Quiet>
  ) : (
    <Card className="overflow-hidden p-0">
      <FileList files={files} />
    </Card>
  );
}
