"use client";

import { useRouter } from "next/navigation";
import { Bike, Car } from "lucide-react";
import { StatusBadge } from "@/components/common";
import {
  DataTable,
  FilterBar,
  type Column,
  type FilterDefinition,
} from "@/components/data";
import { useLocations } from "@/features/locations/api";
import { useMakes } from "@/features/vehicle-models/api";
import { useListParams } from "@/hooks/useListParams";
import {
  VEHICLE_KINDS,
  vehiclePath,
  type VehicleKind,
} from "@/lib/constants/vehicles";
import { EMPTY, formatMoney, formatNumber } from "@/lib/format";
import { useCan } from "@/lib/rbac";
import { useVehicles } from "../api";
import type { Vehicle } from "../types";
import { daysInStock } from "../utils";
import { VehiclePhoto } from "./VehiclePhoto";

type FilterKey =
  | "vin"
  | "searchTerm"
  | "status"
  | "storageLocationId"
  | "brand"
  | "model"
  | "minYear"
  | "maxYear"
  | "minPrice"
  | "maxPrice";

const COMMON_KEYS: FilterKey[] = [
  "status",
  "storageLocationId",
  "brand",
  "model",
  "minYear",
  "maxYear",
  "minPrice",
  "maxPrice",
];

/** Cars have no search over all their texts, so they are found by VIN. */
const FILTER_KEYS: Record<VehicleKind, FilterKey[]> = {
  car: ["vin", ...COMMON_KEYS],
  motorcycle: ["searchTerm", ...COMMON_KEYS],
};

const STATUSES: Record<VehicleKind, string[]> = {
  car: ["AVAILABLE", "RESERVED", "MAINTENANCE", "SOLD"],
  motorcycle: [
    "AVAILABLE",
    "RESERVED",
    "MAINTENANCE",
    "INSPECTION_PENDING",
    "ON_HOLD",
    "DAMAGED",
    "TRANSFER_PENDING",
    "EXPORTED",
    "SOLD",
  ],
};

const days = (vehicle: Vehicle) => {
  const count = daysInStock(vehicle);
  if (count === undefined) return EMPTY;
  return `${formatNumber(count)} ${count === 1 ? "day" : "days"}`;
};

interface VehicleListProps {
  kind: VehicleKind;
  /** Shows only the vehicles at this location, without that filter */
  locationId?: number;
  addButton?: React.ReactNode;
}

/** Filters and table, on the list pages and on the page of a location. */
export function VehicleList({ kind, locationId, addButton }: VehicleListProps) {
  const router = useRouter();
  const can = useCan();
  const { data: locations = [] } = useLocations();
  const { data: makes = [] } = useMakes(kind);
  const params = useListParams<FilterKey>(FILTER_KEYS[kind]);
  const query = useVehicles(kind, {
    ...params.query,
    ...(locationId && { storageLocationId: locationId }),
  });

  const { nouns } = VEHICLE_KINDS[kind];
  const isCar = kind === "car";

  const filters: FilterDefinition<FilterKey>[] = [
    isCar
      ? { key: "vin", label: "Search by VIN", type: "search" }
      : {
          key: "searchTerm",
          label: "Search by VIN, plate, make or model",
          type: "search",
          className: "sm:w-80",
        },
    { key: "status", label: "Status", type: "select", options: STATUSES[kind] },
    {
      key: "storageLocationId",
      label: "Location",
      type: "select",
      options: locations.map(({ id, name }) => ({
        value: String(id),
        label: name,
      })),
    },
    {
      key: "brand",
      label: "Make",
      type: "select",
      options: makes.map((make) => ({ value: make, label: make })),
    },
    {
      key: "model",
      label: "Model",
      type: "search",
      className: "sm:w-44",
      advanced: true,
    },
    { key: "minYear", label: "From year", type: "number", advanced: true },
    { key: "maxYear", label: "To year", type: "number", advanced: true },
    { key: "minPrice", label: "From ₹", type: "number", advanced: true },
    { key: "maxPrice", label: "To ₹", type: "number", advanced: true },
  ];

  const columns: Column<Vehicle>[] = [
    {
      key: "vehicle",
      header: isCar ? "Car" : "Motorcycle",
      sortField: isCar ? "carModel.make" : "motorcycleModel.make",
      cell: (vehicle) => (
        <div className="flex items-center gap-3">
          <VehiclePhoto
            kind={kind}
            url={vehicle.photos[0]?.url}
            className="h-11 w-16"
          />
          <div className="min-w-0">
            <div className="font-medium">{vehicle.name}</div>
            <div className="text-muted-foreground font-mono text-xs">
              {vehicle.vinNumber}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: "plate",
      header: "Plate",
      sortField: "registrationNumber",
      cell: (vehicle) => (
        <span className="font-mono text-sm">
          {vehicle.registrationNumber || EMPTY}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      sortField: "status",
      cell: (vehicle) => <StatusBadge status={vehicle.status} />,
    },
    {
      key: "mileage",
      header: "Mileage",
      sortField: "mileageKm",
      align: "right",
      className: "hidden xl:table-cell",
      cell: (vehicle) =>
        vehicle.mileageKm == null
          ? EMPTY
          : `${formatNumber(vehicle.mileageKm)} km`,
    },
    ...(locationId
      ? []
      : [
          {
            key: "location",
            header: "Location",
            className: "hidden lg:table-cell",
            cell: (vehicle: Vehicle) => vehicle.locationName ?? EMPTY,
          },
        ]),
    ...(can("inventory:value")
      ? [
          {
            key: "purchasePrice",
            header: "Purchase price",
            sortField: "purchasePrice",
            align: "right" as const,
            className: "hidden xl:table-cell",
            cell: (vehicle: Vehicle) => formatMoney(vehicle.purchasePrice),
          },
        ]
      : []),
    {
      key: "sellingPrice",
      header: "Selling price",
      sortField: "sellingPrice",
      align: "right",
      cell: (vehicle) => formatMoney(vehicle.sellingPrice),
    },
    {
      key: "days",
      header: "In stock",
      align: "right",
      className: "hidden xl:table-cell",
      cell: days,
    },
  ];

  const Icon = isCar ? Car : Bike;

  return (
    <div className="flex flex-col gap-4">
      <FilterBar
        filters={
          locationId
            ? filters.filter(({ key }) => key !== "storageLocationId")
            : filters
        }
        params={params}
      />
      <DataTable
        columns={columns}
        query={query}
        params={params}
        rowKey={(vehicle) => vehicle.id}
        noun={nouns}
        empty={{
          icon: <Icon />,
          description: locationId
            ? `There are no ${nouns} at this location.`
            : `The ${nouns} you add will show here.`,
          action: addButton,
        }}
        onRowClick={(vehicle) => router.push(vehiclePath(kind, vehicle.id))}
      />
    </div>
  );
}
