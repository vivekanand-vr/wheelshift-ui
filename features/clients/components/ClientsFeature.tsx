"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Users } from "lucide-react";
import { Container, PageHeader, StatusBadge } from "@/components/common";
import { DataTable, FilterBar, type Column } from "@/components/data";
import { Button } from "@/components/ui/button";
import { useListParams } from "@/hooks/useListParams";
import { EMPTY, formatDate, formatNumber } from "@/lib/format";
import { Can } from "@/lib/rbac";
import { useClients, type Client } from "../api";
import { ClientAvatar } from "./ClientAvatar";
import { ClientFormDialog } from "./ClientFormDialog";

const COLUMNS: Column<Client>[] = [
  {
    key: "name",
    header: "Name",
    sortField: "name",
    cell: (client) => (
      <div className="flex items-center gap-3">
        <ClientAvatar client={client} />
        <span className="font-medium">{client.name}</span>
      </div>
    ),
  },
  {
    key: "phone",
    header: "Phone",
    cell: ({ phone }) => (
      <span className="whitespace-nowrap">{phone || EMPTY}</span>
    ),
  },
  {
    key: "email",
    header: "Email",
    sortField: "email",
    className: "hidden md:table-cell",
    cell: ({ email }) => email,
  },
  {
    key: "city",
    header: "City",
    sortField: "location",
    className: "hidden lg:table-cell",
    cell: ({ location }) => location || EMPTY,
  },
  {
    key: "purchases",
    header: "Purchases",
    sortField: "totalPurchases",
    align: "right",
    className: "hidden lg:table-cell",
    cell: ({ totalPurchases }) => formatNumber(totalPurchases ?? 0),
  },
  {
    key: "last",
    header: "Last purchase",
    sortField: "lastPurchase",
    className: "hidden xl:table-cell",
    cell: ({ lastPurchase }) => formatDate(lastPurchase),
  },
  {
    key: "status",
    header: "Status",
    sortField: "status",
    cell: ({ status }) => <StatusBadge status={status} />,
  },
];

export function ClientsFeature() {
  const router = useRouter();
  const [isAdding, setAdding] = useState(false);
  const params = useListParams(["searchTerm", "status"]);
  const query = useClients(params.query);

  const addButton = (
    <Can permission="clients:write">
      <Button onClick={() => setAdding(true)}>
        <Plus />
        Add client
      </Button>
    </Can>
  );

  return (
    <Container className="space-y-4">
      <PageHeader
        title="Clients"
        description="People who ask about vehicles and buy them"
        actions={addButton}
      />
      <FilterBar
        filters={[
          {
            key: "searchTerm",
            label: "Search by name, email or phone",
            type: "search",
            className: "sm:w-80",
          },
          {
            key: "status",
            label: "Status",
            type: "select",
            options: ["ACTIVE", "INACTIVE"],
          },
        ]}
        params={{
          ...params,
          // The API cannot combine them, so a new choice replaces the other one
          setFilters: (changes) =>
            params.setFilters({
              ...(changes.searchTerm && { status: undefined }),
              ...(changes.status && { searchTerm: undefined }),
              ...changes,
            }),
        }}
      />
      <DataTable
        columns={COLUMNS}
        query={query}
        params={params}
        rowKey={({ id }) => id}
        noun="clients"
        empty={{
          icon: <Users className="h-10 w-10" />,
          description: "The clients you add will show here.",
          action: addButton,
        }}
        onRowClick={({ id }) => router.push(`/clients/${id}`)}
      />
      {isAdding && (
        <ClientFormDialog
          onClose={() => setAdding(false)}
          onSaved={({ id }) => router.push(`/clients/${id}`)}
        />
      )}
    </Container>
  );
}
