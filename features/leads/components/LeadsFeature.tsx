"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MessageSquare, Plus } from "lucide-react";
import { Container, PageHeader, StatusBadge } from "@/components/common";
import { DataTable, FilterBar, type Column } from "@/components/data";
import { ClientPicker } from "@/components/pickers";
import { Button } from "@/components/ui/button";
import { useClient } from "@/features/clients/api";
import { VehicleSummaryCell } from "@/features/vehicles/components/VehicleCell";
import { useEmployeeFilter } from "@/hooks/useEmployeeFilter";
import { useListParams } from "@/hooks/useListParams";
import { EMPTY, enumLabel, formatDate } from "@/lib/format";
import { Can, useCan } from "@/lib/rbac";
import { useLeads, useLeadScores } from "../api";
import type { Lead } from "../types";
import { FOLLOW_UPS, LEAD_STATUSES } from "../utils";
import { FollowUpDate } from "./FollowUpDate";
import { LeadFormDialog } from "./LeadFormDialog";
import { ScoreBadge } from "./ScoreBadge";

export function LeadsFeature() {
  const router = useRouter();
  const can = useCan();
  const [isAdding, setAdding] = useState(false);
  const employees = useEmployeeFilter("My leads");

  const params = useListParams([
    "assignee",
    "status",
    "followUp",
    "clientId",
    "startDate",
    "endDate",
  ]);
  const { assignee, followUp, ...rest } = params.query;
  const query = useLeads({
    ...rest,
    assignedEmployeeId: employees.toId(assignee),
    followUpBy: followUp && FOLLOW_UPS[followUp]?.by(),
  });
  const { data: scores } = useLeadScores(
    query.data?.content.map(({ id }) => id) ?? [],
    can("lead-scoring:read")
  );
  const clientId = Number(params.filters.clientId);
  const { data: client } = useClient(clientId, !!clientId);

  const columns: Column<Lead>[] = [
    // Not there at all while the AI service is off
    ...(scores
      ? [
          {
            key: "score",
            header: "Score",
            cell: ({ id }: Lead) => {
              const score = scores.get(id);
              return score ? <ScoreBadge score={score} /> : EMPTY;
            },
          },
        ]
      : []),
    {
      key: "client",
      header: "Client",
      sortField: "client.name",
      cell: ({ clientName }) => (
        <span className="font-medium">{clientName}</span>
      ),
    },
    {
      key: "vehicle",
      header: "Vehicle",
      cell: ({ vehicle }) => <VehicleSummaryCell vehicle={vehicle} />,
    },
    {
      key: "type",
      header: "About",
      className: "hidden xl:table-cell",
      cell: ({ inquiryType }) => enumLabel(inquiryType),
    },
    {
      key: "status",
      header: "Status",
      sortField: "status",
      cell: ({ status }) => <StatusBadge status={status} />,
    },
    {
      key: "assignee",
      header: "Assigned to",
      className: "hidden lg:table-cell",
      cell: ({ assignedEmployeeName }) =>
        assignedEmployeeName ?? (
          <span className="text-muted-foreground">Unassigned</span>
        ),
    },
    {
      key: "followUp",
      header: "Next contact",
      sortField: "followUpDate",
      className: "hidden md:table-cell",
      cell: (lead) => <FollowUpDate lead={lead} />,
    },
    {
      key: "created",
      header: "Created",
      sortField: "createdAt",
      className: "hidden xl:table-cell",
      cell: ({ createdAt }) => (
        <span className="whitespace-nowrap">{formatDate(createdAt)}</span>
      ),
    },
  ];

  const addButton = (
    <Can permission="inquiries:write">
      <Button onClick={() => setAdding(true)}>
        <Plus />
        New lead
      </Button>
    </Can>
  );

  return (
    <Container className="space-y-4">
      <PageHeader
        title="Leads"
        description="Client inquiries and their follow-ups"
        actions={addButton}
      />
      <FilterBar
        params={params}
        filters={[
          {
            key: "assignee",
            label: "Assigned to",
            type: "select",
            options: employees.options,
          },
          {
            key: "status",
            label: "Status",
            type: "select",
            options: LEAD_STATUSES,
          },
          {
            key: "followUp",
            label: "Next contact",
            type: "select",
            options: Object.entries(FOLLOW_UPS).map(([value, { label }]) => ({
              value,
              label,
            })),
          },
          {
            key: "startDate",
            label: "Created from",
            type: "date",
            className: "w-40",
          },
          {
            key: "endDate",
            label: "Created to",
            type: "date",
            className: "w-40",
          },
        ]}
      >
        <ClientPicker
          anyStatus
          className="w-56"
          placeholder="Client: all"
          value={client ?? null}
          onChange={(next) =>
            params.setFilters({ clientId: next ? String(next.id) : undefined })
          }
        />
      </FilterBar>
      <DataTable
        columns={columns}
        query={query}
        params={params}
        rowKey={({ id }) => id}
        noun="leads"
        empty={{
          icon: <MessageSquare className="h-10 w-10" />,
          description: "When a client asks about a vehicle, add a lead.",
          action: addButton,
        }}
        onRowClick={({ id }) => router.push(`/leads/${id}`)}
      />
      {isAdding && <LeadFormDialog onClose={() => setAdding(false)} />}
    </Container>
  );
}
