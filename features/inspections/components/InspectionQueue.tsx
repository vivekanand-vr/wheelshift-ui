"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ClipboardCheck } from "lucide-react";
import { DataTable, type Column } from "@/components/data";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { VehiclePhoto } from "@/features/vehicles/components/VehiclePhoto";
import type { Vehicle } from "@/features/vehicles/types";
import { daysInStock } from "@/features/vehicles/utils";
import { useListParams } from "@/hooks/useListParams";
import { newInspectionPath, vehiclePath } from "@/lib/constants/vehicles";
import { EMPTY, formatNumber } from "@/lib/format";
import { useCan } from "@/lib/rbac";
import { useCarsToInspect } from "../api";
import { InspectionsPage } from "./InspectionsPage";

/** The dashboards count with one year as well */
const DEFAULT_DAYS = 365;
const PERIODS = [30, 90, 180, DEFAULT_DAYS];

export function InspectionQueue() {
  const router = useRouter();
  const can = useCan();
  const params = useListParams(["days"]);
  const { page, size } = params.query;
  const chosen = Number(params.filters.days);
  const days = PERIODS.includes(chosen) ? chosen : DEFAULT_DAYS;
  const query = useCarsToInspect({ days, page, size });

  const columns: Column<Vehicle>[] = [
    {
      key: "vehicle",
      header: "Car",
      cell: (car) => (
        <div className="flex items-center gap-3">
          <VehiclePhoto
            kind="car"
            url={car.photos[0]?.url}
            className="h-11 w-16"
          />
          <div className="min-w-0">
            <div className="font-medium">{car.name}</div>
            <div className="text-muted-foreground font-mono text-xs">
              {car.vinNumber}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: "plate",
      header: "Plate",
      cell: (car) => (
        <span className="font-mono">{car.registrationNumber || EMPTY}</span>
      ),
    },
    {
      key: "location",
      header: "Location",
      className: "hidden sm:table-cell",
      cell: (car) => car.locationName ?? EMPTY,
    },
    {
      key: "days",
      header: "In stock",
      align: "right",
      className: "hidden sm:table-cell",
      cell: (car) => {
        const count = daysInStock(car);
        return count === undefined
          ? EMPTY
          : `${formatNumber(count)} ${count === 1 ? "day" : "days"}`;
      },
    },
    ...(can("inspections:create")
      ? [
          {
            key: "inspect",
            header: "",
            align: "right" as const,
            cell: (car: Vehicle) => (
              <Button asChild variant="outline">
                <Link
                  href={newInspectionPath("car", car.id)}
                  aria-label={`Inspect ${car.name}`}
                  onClick={(event) => event.stopPropagation()}
                >
                  Inspect
                </Link>
              </Button>
            ),
          },
        ]
      : []),
  ];

  return (
    <InspectionsPage tab="queue">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Select
          value={String(days)}
          onValueChange={(next) =>
            params.setFilters({
              days: Number(next) === DEFAULT_DAYS ? undefined : next,
            })
          }
        >
          <SelectTrigger aria-label="Period without an inspection">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PERIODS.map((period) => (
              <SelectItem key={period} value={String(period)}>
                Not inspected for {period} days
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="text-muted-foreground text-sm">
          Cars only. For a motorcycle, use New inspection.
        </p>
      </div>
      <DataTable
        columns={columns}
        query={query}
        params={{ ...params, hasFilters: false }}
        rowKey={(car) => car.id}
        noun="cars"
        empty={{
          icon: <ClipboardCheck className="h-10 w-10" />,
          title: "Nothing to inspect",
          description: `Every car in stock was inspected in the last ${days} days.`,
        }}
        onRowClick={(car) => router.push(vehiclePath("car", car.id))}
      />
    </InspectionsPage>
  );
}
