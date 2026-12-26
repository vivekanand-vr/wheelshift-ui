"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MessageSquarePlus, Pencil, Power, Trash2 } from "lucide-react";
import {
  BackLink,
  ConfirmationDialog,
  Container,
  ErrorState,
  Facts,
  Note,
  PageHeader,
  PersonAvatar,
  RecordTabs,
  SectionCard,
  StatusBadge,
} from "@/components/common";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ShareAccess } from "@/features/access-control/components/ShareAccess";
import { LeadFormDialog } from "@/features/leads/components/LeadFormDialog";
import { EMPTY, formatDate, formatNumber } from "@/lib/format";
import { useCan } from "@/lib/rbac";
import { useClient, useDeleteClient, useSetClientStatus } from "../api";
import { ClientFormDialog } from "./ClientFormDialog";
import {
  AppointmentsTab,
  ClientDocumentsTab,
  LeadsTab,
  PurchasesTab,
  ReservationsTab,
} from "./ClientTabs";
import { ContactButtons } from "./ContactButtons";

export function ClientDetail({ id }: { id: number }) {
  const router = useRouter();
  const can = useCan();
  const { data: client, error, refetch } = useClient(id);
  const setStatus = useSetClientStatus(id);
  const remove = useDeleteClient(id);
  const [dialog, setDialog] = useState<"edit" | "lead" | "delete">();
  const close = () => setDialog(undefined);

  if (!client) {
    return (
      <Container>
        <BackLink href="/clients" label="Clients" />
        {error ? (
          <ErrorState
            error={error}
            noun="this client"
            onRetry={() => refetch()}
          />
        ) : (
          <Skeleton className="h-64" />
        )}
      </Container>
    );
  }

  const isActive = client.status === "ACTIVE";
  const hasBought = !!client.totalPurchases;

  const tabs = [
    can("inquiries:read") && {
      key: "leads",
      label: "Leads",
      content: <LeadsTab id={id} />,
    },
    can("reservations:read") && {
      key: "reservations",
      label: "Reservations",
      content: <ReservationsTab id={id} />,
    },
    can("sales:read") && {
      key: "purchases",
      label: "Purchases",
      content: <PurchasesTab id={id} />,
    },
    can("events:read") && {
      key: "appointments",
      label: "Appointments",
      content: <AppointmentsTab id={id} />,
    },
    {
      key: "documents",
      label: "Documents",
      content: <ClientDocumentsTab client={client} />,
    },
  ].filter((tab) => !!tab);

  return (
    <Container>
      <PageHeader
        back={{ href: "/clients", label: "Clients" }}
        media={<PersonAvatar person={client} className="size-14 text-lg" />}
        title={client.name}
        meta={<StatusBadge status={client.status} />}
        actions={
          <>
            {isActive && can("inquiries:write") && (
              <Button onClick={() => setDialog("lead")}>
                <MessageSquarePlus />
                New lead
              </Button>
            )}
            <ContactButtons phone={client.phone} email={client.email} />
            {client.allowedActions?.includes("EDIT") && (
              <Button variant="outline" onClick={() => setDialog("edit")}>
                <Pencil />
                Edit
              </Button>
            )}
            {can("clients:write") && (
              <Button
                variant="outline"
                disabled={setStatus.isPending}
                onClick={() =>
                  setStatus.mutate(isActive ? "INACTIVE" : "ACTIVE")
                }
              >
                <Power />
                {isActive ? "Set inactive" : "Set active"}
              </Button>
            )}
            <ShareAccess type="CLIENT" id={id} />
            {/* The API would delete the sales of the client as well */}
            {can("clients:delete") && !hasBought && (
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

      {!isActive && (
        <Note>Only active clients can get new leads and reservations.</Note>
      )}

      <SectionCard title="Details">
        <Facts
          items={[
            { label: "Phone", value: client.phone || EMPTY },
            { label: "Email", value: client.email || EMPTY },
            { label: "City", value: client.location || EMPTY },
            {
              label: "Purchases",
              value: formatNumber(client.totalPurchases ?? 0),
            },
            { label: "Last purchase", value: formatDate(client.lastPurchase) },
            { label: "Client since", value: formatDate(client.createdAt) },
          ]}
        />
      </SectionCard>

      <RecordTabs tabs={tabs} />

      {dialog === "edit" && (
        <ClientFormDialog client={client} onClose={close} />
      )}
      {dialog === "lead" && <LeadFormDialog client={client} onClose={close} />}
      <ConfirmationDialog
        open={dialog === "delete"}
        onClose={close}
        title={`Delete ${client.name}?`}
        description="The client is removed together with closed leads and past reservations. This cannot be undone. To keep the history, set the client inactive instead."
        confirmText="Delete client"
        isLoading={remove.isPending}
        onConfirm={async () => {
          try {
            await remove.mutateAsync();
            router.replace("/clients");
          } catch {
            close(); // the reason is in the toast
          }
        }}
      />
    </Container>
  );
}
