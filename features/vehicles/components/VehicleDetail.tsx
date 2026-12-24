"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ActionBar,
  BackLink,
  ConfirmationDialog,
  Container,
  ErrorState,
  MaybeLink,
  StatusBadge,
} from "@/components/common";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ShareAccess } from "@/features/access-control/components/ShareAccess";
import { LeadFormDialog } from "@/features/leads/components/LeadFormDialog";
import { useHoldingReservation } from "@/features/reservations/api";
import { ReservationFormDialog } from "@/features/reservations/components/ReservationFormDialog";
import { InspectionsTab } from "@/features/inspections/components/InspectionsTab";
import {
  newInspectionPath,
  VEHICLE_KINDS,
  vehiclePath,
  type VehicleKind,
} from "@/lib/constants/vehicles";
import {
  EMPTY,
  enumLabel,
  formatDate,
  formatMoney,
  formatNumber,
  formatPercent,
} from "@/lib/format";
import { useCan } from "@/lib/rbac";
import {
  useDeleteVehicle,
  useSetVehicleStatus,
  useSimilarVehicles,
  useVehicle,
} from "../api";
import type { Car, Motorcycle, Vehicle } from "../types";
import { daysInStock, marginOf, toVehicleOption } from "../utils";
import { MoveVehicleDialog } from "./MoveVehicleDialog";
import { PhotoGallery } from "./PhotoGallery";
import {
  DocumentsTab,
  Facts,
  MovementsTab,
  OverviewTab,
  SimilarTab,
} from "./VehicleTabs";

const NOTES: Record<string, string> = {
  RESERVED:
    "Reserved: cancel the reservation or complete the sale to change the status.",
  SOLD: "Sold: this record can no longer be changed.",
};

function factsOf(vehicle: Vehicle) {
  const { kind, data } = vehicle;
  const label = (value?: string) => (value ? enumLabel(value) : EMPTY);
  const days = daysInStock(vehicle);
  return [
    {
      label: "VIN",
      value: <span className="font-mono">{vehicle.vinNumber}</span>,
    },
    {
      label: "Mileage",
      value:
        vehicle.mileageKm == null
          ? EMPTY
          : `${formatNumber(vehicle.mileageKm)} km`,
    },
    { label: "Colour", value: vehicle.color || EMPTY },
    ...(kind === "car"
      ? [
          { label: "Fuel", value: label((data as Car).fuelType) },
          {
            label: "Transmission",
            value: label((data as Car).transmissionType),
          },
          { label: "Body type", value: (data as Car).bodyType || EMPTY },
        ]
      : [
          {
            label: "Model year",
            value: (data as Motorcycle).modelYear ?? EMPTY,
          },
          {
            label: "Engine number",
            value: (data as Motorcycle).engineNumber || EMPTY,
          },
          {
            label: "Chassis number",
            value: (data as Motorcycle).chassisNumber || EMPTY,
          },
          {
            label: "Registered on",
            value: formatDate((data as Motorcycle).registrationDate),
          },
        ]),
    {
      label: "Location",
      value: vehicle.locationId ? (
        <MaybeLink
          href={`/locations/${vehicle.locationId}`}
          className="underline-offset-4 hover:underline"
        >
          {vehicle.locationName}
        </MaybeLink>
      ) : (
        EMPTY
      ),
    },
    { label: "Purchased on", value: formatDate(vehicle.purchaseDate) },
    {
      label: "In stock",
      value:
        days === undefined
          ? EMPTY
          : `${formatNumber(days)} ${days === 1 ? "day" : "days"}`,
    },
  ];
}

export function VehicleDetail({ kind, id }: { kind: VehicleKind; id: number }) {
  const router = useRouter();
  const can = useCan();
  const { title, noun, path } = VEHICLE_KINDS[kind];
  const { data: vehicle, error, refetch } = useVehicle(kind, id);
  const { data: similar = [] } = useSimilarVehicles(kind, id, !!vehicle);
  const setStatus = useSetVehicleStatus(kind, id);
  const remove = useDeleteVehicle(kind, id);
  const holding = useHoldingReservation(
    kind,
    id,
    vehicle?.status === "RESERVED" && can("reservations:read")
  );
  const [dialog, setDialog] = useState<
    "move" | "delete" | "lead" | "reserve"
  >();
  const close = () => setDialog(undefined);

  if (!vehicle) {
    return (
      <Container>
        <BackLink href={path} label={title} />
        {error ? (
          <ErrorState
            error={error}
            noun={`this ${noun}`}
            onRetry={() => refetch()}
          />
        ) : (
          <div className="grid gap-6 lg:grid-cols-3">
            <Skeleton className="aspect-[4/3]" />
            <Skeleton className="h-72 lg:col-span-2" />
          </div>
        )}
      </Container>
    );
  }

  const margin = marginOf(vehicle.sellingPrice, vehicle.purchasePrice);
  const minimumPrice = (vehicle.data as Motorcycle).minimumPrice;
  const note = NOTES[vehicle.status ?? ""];

  return (
    <Container className="space-y-6">
      <div>
        <BackLink href={path} label={title} />
        <div className="grid gap-6 lg:grid-cols-3">
          <PhotoGallery
            kind={kind}
            name={vehicle.name}
            photos={vehicle.photos}
          />
          <div className="space-y-5 lg:col-span-2">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight">
                  {vehicle.name}
                </h1>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <StatusBadge status={vehicle.status} />
                  <span className="text-muted-foreground font-mono text-sm">
                    {vehicle.registrationNumber || "No number plate"}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <p className="text-2xl font-semibold tabular-nums">
                  {formatMoney(vehicle.sellingPrice)}
                </p>
                <p className="text-muted-foreground text-xs">
                  Selling price
                  {minimumPrice != null &&
                    `, at least ${formatMoney(minimumPrice)}`}
                </p>
              </div>
            </div>

            <ActionBar
              allowedActions={vehicle.allowedActions}
              disabled={setStatus.isPending}
              handlers={{
                CREATE_RESERVATION: () => setDialog("reserve"),
                CREATE_INQUIRY: () => setDialog("lead"),
                CREATE_INSPECTION: () =>
                  router.push(newInspectionPath(kind, id)),
                EDIT: () => router.push(`${vehiclePath(kind, id)}/edit`),
                MOVE: () => setDialog("move"),
                DELETE: () => setDialog("delete"),
              }}
              onChangeStatus={(status) => setStatus.mutate(status)}
            >
              {/* The API cannot share motorcycles */}
              {kind === "car" && <ShareAccess type="CAR" id={id} />}
            </ActionBar>
            {note && (
              <p className="text-muted-foreground text-sm">
                {note}{" "}
                {holding && (
                  <Link
                    href={`/reservations/${holding.id}`}
                    className="underline underline-offset-4"
                  >
                    Open the reservation
                  </Link>
                )}
              </p>
            )}

            <Card className="p-5">
              <Facts items={factsOf(vehicle)} />
            </Card>

            {can("inventory:value") && (
              <Card className="gap-4 p-5">
                <h2 className="font-semibold">Cost</h2>
                <Facts
                  items={[
                    {
                      label: "Purchase price",
                      value: formatMoney(vehicle.purchasePrice),
                    },
                    { label: "Margin", value: formatMoney(margin?.amount) },
                    {
                      label: "Margin of selling price",
                      value: formatPercent(margin?.percent),
                    },
                  ]}
                />
              </Card>
            )}
          </div>
        </div>
      </div>

      <Tabs defaultValue="overview" className="gap-4">
        <div className="overflow-x-auto">
          <TabsList>
            <TabsTrigger value="overview" className="px-4">
              Overview
            </TabsTrigger>
            {can("inspections:read") && (
              <TabsTrigger value="inspections" className="px-4">
                Inspections
              </TabsTrigger>
            )}
            <TabsTrigger value="movements" className="px-4">
              Movements
            </TabsTrigger>
            <TabsTrigger value="documents" className="px-4">
              Documents
              {vehicle.documents.length > 0 && ` (${vehicle.documents.length})`}
            </TabsTrigger>
            {similar.length > 0 && (
              <TabsTrigger value="similar" className="px-4">
                Similar
              </TabsTrigger>
            )}
          </TabsList>
        </div>
        <TabsContent value="overview">
          <OverviewTab vehicle={vehicle} />
        </TabsContent>
        <TabsContent value="inspections">
          <InspectionsTab vehicle={vehicle} />
        </TabsContent>
        <TabsContent value="movements">
          <MovementsTab vehicle={vehicle} />
        </TabsContent>
        <TabsContent value="documents">
          <DocumentsTab vehicle={vehicle} />
        </TabsContent>
        <TabsContent value="similar">
          <SimilarTab vehicle={vehicle} />
        </TabsContent>
      </Tabs>

      {dialog === "lead" && (
        <LeadFormDialog vehicle={toVehicleOption(vehicle)} onClose={close} />
      )}
      {dialog === "reserve" && (
        <ReservationFormDialog
          vehicle={toVehicleOption(vehicle)}
          onClose={close}
        />
      )}
      {dialog === "move" && (
        <MoveVehicleDialog vehicle={vehicle} onClose={close} />
      )}
      <ConfirmationDialog
        open={dialog === "delete"}
        onClose={close}
        title={`Delete ${vehicle.name}?`}
        description={`The ${noun} is removed together with its movement history. This cannot be undone. A ${noun} with transactions cannot be deleted; set it to maintenance instead.`}
        confirmText={`Delete ${noun}`}
        isLoading={remove.isPending}
        onConfirm={async () => {
          try {
            await remove.mutateAsync();
            router.replace(path);
          } catch {
            close(); // the reason is in the toast
          }
        }}
      />
    </Container>
  );
}
