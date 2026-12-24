"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { BookOpen, Pencil, Plus, Trash2 } from "lucide-react";
import {
  ConfirmationDialog,
  Container,
  LinkTabs,
  PageHeader,
} from "@/components/common";
import {
  DataTable,
  FilterBar,
  type Column,
  type FilterDefinition,
} from "@/components/data";
import { Button } from "@/components/ui/button";
import { useListParams } from "@/hooks/useListParams";
import {
  FUEL_TYPES,
  MOTORCYCLE_TYPES,
  type VehicleKind,
} from "@/lib/constants/vehicles";
import { EMPTY, enumLabel, formatMoney } from "@/lib/format";
import { Can, useCan } from "@/lib/rbac";
import {
  useBodyTypes,
  useDeleteModel,
  useVehicleModels,
  type VehicleModel,
} from "../api";
import { ModelFormDialog } from "./ModelFormDialog";

type FilterKey = "make" | "model" | "fuelType" | "bodyType" | "vehicleType";

const FILTER_KEYS: Record<VehicleKind, FilterKey[]> = {
  car: ["make", "model", "fuelType", "bodyType"],
  motorcycle: ["make", "model", "fuelType", "vehicleType"],
};

function ModelsTable({ kind }: { kind: VehicleKind }) {
  const can = useCan();
  const params = useListParams<FilterKey>(FILTER_KEYS[kind]);
  const query = useVehicleModels(kind, params.query);
  const { data: bodyTypes = [] } = useBodyTypes();
  const { mutateAsync: remove, isPending: isDeleting } = useDeleteModel(kind);
  const [dialog, setDialog] = useState<{
    type: "add" | "edit" | "delete";
    model?: VehicleModel;
  }>();
  const close = () => setDialog(undefined);

  const isCar = kind === "car";
  const filters: FilterDefinition<FilterKey>[] = [
    { key: "make", label: "Make", type: "search", className: "sm:w-52" },
    { key: "model", label: "Model", type: "search", className: "sm:w-52" },
    { key: "fuelType", label: "Fuel", type: "select", options: FUEL_TYPES },
    isCar
      ? {
          key: "bodyType",
          label: "Body type",
          type: "select",
          options: bodyTypes.map((value) => ({ value, label: value })),
        }
      : {
          key: "vehicleType",
          label: "Type",
          type: "select",
          options: MOTORCYCLE_TYPES,
        },
  ];

  const columns: Column<VehicleModel>[] = [
    {
      key: "make",
      header: "Make",
      sortField: "make",
      cell: (row) => <span className="font-medium">{row.make}</span>,
    },
    {
      key: "model",
      header: "Model",
      sortField: "model",
      cell: (row) => (
        <>
          {row.model}
          {row.variant && (
            <div className="text-muted-foreground text-xs">{row.variant}</div>
          )}
        </>
      ),
    },
    ...(isCar
      ? []
      : [
          {
            key: "year",
            header: "Year",
            sortField: "year",
            cell: (row: VehicleModel) => row.year ?? EMPTY,
          },
        ]),
    {
      key: "type",
      header: isCar ? "Body type" : "Type",
      sortField: isCar ? "bodyType" : "vehicleType",
      cell: (row) =>
        (isCar
          ? row.bodyType
          : row.vehicleType && enumLabel(row.vehicleType)) || EMPTY,
    },
    {
      key: "fuel",
      header: "Fuel",
      sortField: "fuelType",
      cell: (row) => (row.fuelType ? enumLabel(row.fuelType) : EMPTY),
    },
    {
      key: "transmission",
      header: "Transmission",
      className: "hidden lg:table-cell",
      cell: (row) =>
        row.transmissionType ? enumLabel(row.transmissionType) : EMPTY,
    },
    {
      key: "price",
      header: "New price",
      sortField: "exShowroomPrice",
      align: "right",
      cell: (row) => formatMoney(row.exShowroomPrice),
    },
  ];

  const canEdit = can("vehicle-models:write");
  const canDelete = can("vehicle-models:delete");
  if (canEdit || canDelete) {
    columns.push({
      key: "actions",
      header: "",
      align: "right",
      cell: (row) => (
        <div className="flex justify-end gap-1">
          {canEdit && (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Edit ${row.make} ${row.model}`}
              onClick={() => setDialog({ type: "edit", model: row })}
            >
              <Pencil />
            </Button>
          )}
          {canDelete && (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Delete ${row.make} ${row.model}`}
              onClick={() => setDialog({ type: "delete", model: row })}
            >
              <Trash2 />
            </Button>
          )}
        </div>
      ),
    });
  }

  return (
    <div className="space-y-4">
      <FilterBar filters={filters} params={params}>
        <Can permission="vehicle-models:write">
          <Button
            className="order-last ml-auto"
            onClick={() => setDialog({ type: "add" })}
          >
            <Plus />
            Add model
          </Button>
        </Can>
      </FilterBar>
      <DataTable
        columns={columns}
        query={query}
        params={params}
        rowKey={(row) => row.id}
        noun="models"
        empty={{ icon: <BookOpen className="h-10 w-10" /> }}
      />

      {(dialog?.type === "add" || dialog?.type === "edit") && (
        <ModelFormDialog kind={kind} model={dialog.model} onClose={close} />
      )}
      <ConfirmationDialog
        open={dialog?.type === "delete"}
        onClose={close}
        title={`Delete ${[dialog?.model?.make, dialog?.model?.model, dialog?.model?.variant].filter(Boolean).join(" ")}?`}
        description="The model is removed for good. This only works while no vehicle uses it, and cannot be undone."
        confirmText="Delete model"
        isLoading={isDeleting}
        onConfirm={async () => {
          // A failure is explained in a toast
          await remove(dialog!.model!.id).catch(() => undefined);
          close();
        }}
      />
    </div>
  );
}

export function VehicleModelsFeature() {
  const kind =
    useSearchParams().get("type") === "motorcycle" ? "motorcycle" : "car";

  return (
    <Container>
      <PageHeader
        title="Vehicle models"
        description="The makes, models and variants that vehicles can have"
      />
      <LinkTabs
        label="Kind of vehicle"
        tabs={[
          {
            href: "/vehicle-models",
            label: "Cars",
            active: kind === "car",
          },
          {
            href: "/vehicle-models?type=motorcycle",
            label: "Motorcycles",
            active: kind === "motorcycle",
          },
        ]}
      />
      <div className="mt-4">
        <ModelsTable key={kind} kind={kind} />
      </div>
    </Container>
  );
}
