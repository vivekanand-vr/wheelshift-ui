"use client";

import { useRouter } from "next/navigation";
import { ClipboardCheck } from "lucide-react";
import { StatusBadge } from "@/components/common";
import {
  DataTable,
  FilterBar,
  type Column,
  type FilterDefinition,
} from "@/components/data";
import { VehicleCell } from "@/features/vehicles/components/VehicleCell";
import { useListParams } from "@/hooks/useListParams";
import {
  inspectionPath,
  RATINGS,
  VEHICLE_KINDS,
  type VehicleKind,
} from "@/lib/constants/vehicles";
import { EMPTY, enumLabel, formatDate, formatMoney } from "@/lib/format";
import { MOTORCYCLE_LISTS, useInspections } from "../api";
import type { Inspection } from "../types";
import { InspectionsPage } from "./InspectionsPage";
import { ResultBadge } from "./ResultBadge";

type FilterKey = "show" | "startDate" | "endDate";

const DATES: FilterDefinition<FilterKey>[] = [
  { key: "startDate", label: "From date", type: "date", className: "w-40" },
  { key: "endDate", label: "To date", type: "date", className: "w-40" },
];

const FILTERS: Record<VehicleKind, FilterDefinition<FilterKey>[]> = {
  car: DATES,
  motorcycle: [
    {
      key: "show",
      label: "Show",
      type: "select",
      options: [
        ...Object.entries(MOTORCYCLE_LISTS).map(([value, { label }]) => ({
          value,
          label,
        })),
        ...RATINGS.map((value) => ({
          value,
          label: `Condition: ${enumLabel(value).toLowerCase()}`,
        })),
      ],
    },
    ...DATES,
  ],
};

/** Past inspections of all cars, or of all motorcycles */
export function InspectionHistory({ kind }: { kind: VehicleKind }) {
  const router = useRouter();
  const params = useListParams<FilterKey>(
    kind === "car" ? ["startDate", "endDate"] : ["show", "startDate", "endDate"]
  );
  const query = useInspections(kind, params.query);

  // The API has no search over both, so a new choice replaces the other one
  const setFilters: typeof params.setFilters = (changes) =>
    params.setFilters({
      ...(changes.show && { startDate: undefined, endDate: undefined }),
      ...((changes.startDate || changes.endDate) && { show: undefined }),
      ...changes,
    });

  const columns: Column<Inspection>[] = [
    {
      key: "vehicle",
      header: enumLabel(VEHICLE_KINDS[kind].noun),
      cell: ({ vehicleId, vin }) => (
        <VehicleCell kind={kind} id={vehicleId} vin={vin} />
      ),
    },
    {
      key: "date",
      header: "Date",
      cell: ({ date }) => (
        <span className="whitespace-nowrap">{formatDate(date)}</span>
      ),
    },
    {
      key: "inspector",
      header: "Inspector",
      className: "hidden md:table-cell",
      cell: ({ inspectorName }) => inspectorName || EMPTY,
    },
    ...(kind === "motorcycle"
      ? [
          {
            key: "condition",
            header: "Condition",
            className: "hidden md:table-cell",
            cell: ({ overallCondition }: Inspection) =>
              overallCondition ? (
                <StatusBadge status={overallCondition} />
              ) : (
                EMPTY
              ),
          },
        ]
      : []),
    {
      key: "result",
      header: "Result",
      cell: ({ passed }) => <ResultBadge passed={passed} />,
    },
    {
      key: "cost",
      header: "Repair cost",
      align: "right",
      className: "hidden sm:table-cell",
      cell: ({ repairCost }) => formatMoney(repairCost),
    },
  ];

  return (
    <InspectionsPage tab={kind}>
      <FilterBar filters={FILTERS[kind]} params={{ ...params, setFilters }} />
      <DataTable
        columns={columns}
        query={query}
        params={params}
        rowKey={({ id }) => id}
        noun="inspections"
        empty={{
          icon: <ClipboardCheck className="h-10 w-10" />,
          description: `Inspections of ${VEHICLE_KINDS[kind].nouns} will show here.`,
        }}
        onRowClick={({ id }) => router.push(inspectionPath(kind, id))}
      />
    </InspectionsPage>
  );
}
