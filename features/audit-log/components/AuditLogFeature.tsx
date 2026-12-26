"use client";

import { ScrollText } from "lucide-react";
import {
  Container,
  MaybeLink,
  PageHeader,
  StatusBadge,
} from "@/components/common";
import { DataTable, FilterBar, type Column } from "@/components/data";
import { useEmployeeFilter } from "@/hooks/useEmployeeFilter";
import { useListParams } from "@/hooks/useListParams";
import { EMPTY, enumLabel, formatDateTime } from "@/lib/format";
import { useAuditLog, type AuditEntry } from "../api";
import { actionLabel, ACTIONS, CATEGORIES, LEVELS, recordOf } from "../utils";

function RecordLink({ entry }: { entry: AuditEntry }) {
  const record = recordOf(entry);
  if (!record) return <>{enumLabel(entry.category)}</>;
  return (
    <MaybeLink
      href={record.href}
      className={record.href && "w-fit rounded-sm underline underline-offset-4"}
    >
      {record.label}
    </MaybeLink>
  );
}

const COLUMNS: Column<AuditEntry>[] = [
  {
    key: "time",
    header: "Time",
    cell: ({ createdAt }) => (
      <span className="whitespace-nowrap">{formatDateTime(createdAt)}</span>
    ),
  },
  {
    key: "person",
    header: "Person",
    cell: ({ performedByName }) => performedByName ?? "System",
  },
  {
    key: "action",
    header: "Action",
    cell: ({ action }) => (
      <span className="font-medium">{actionLabel(action)}</span>
    ),
  },
  {
    key: "record",
    header: "Record",
    cell: (entry) => <RecordLink entry={entry} />,
  },
  {
    key: "level",
    header: "Level",
    cell: ({ level }) => <StatusBadge status={level} />,
  },
  {
    key: "details",
    header: "Details",
    className: "hidden md:table-cell",
    cell: ({ details }) => (
      <span className="block max-w-md min-w-40 break-words">
        {details || EMPTY}
      </span>
    ),
  },
];

export function AuditLogFeature() {
  const params = useListParams([
    "category",
    "level",
    "action",
    "performedById",
    "entityId",
  ]);
  const people = useEmployeeFilter("Me");
  const query = useAuditLog({
    ...params.query,
    performedById: people.toId(params.filters.performedById),
  });

  return (
    <Container>
      <PageHeader title="Audit log" description="Who changed what, and when" />
      <FilterBar
        params={params}
        filters={[
          {
            key: "category",
            label: "Category",
            type: "select",
            options: CATEGORIES,
          },
          { key: "level", label: "Level", type: "select", options: LEVELS },
          {
            key: "action",
            label: "Action",
            type: "select",
            options: ACTIONS.map((value) => ({
              value,
              label: actionLabel(value),
            })),
          },
          {
            key: "performedById",
            label: "Person",
            type: "select",
            options: people.options,
          },
          {
            key: "entityId",
            label: "Record number",
            type: "number",
            className: "sm:w-52",
          },
        ]}
      />
      <DataTable
        columns={COLUMNS}
        query={query}
        params={params}
        rowKey={({ id }) => id}
        rowClassName={({ level }) =>
          level === "CRITICAL" ? "bg-destructive-soft/60" : undefined
        }
        noun="changes"
        empty={{ icon: <ScrollText /> }}
      />
    </Container>
  );
}
