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
  Facts,
  MaybeLink,
  Note,
  PageHeader,
  RecordTabs,
  SectionCard,
  StatusBadge,
} from "@/components/common";
import { Skeleton } from "@/components/ui/skeleton";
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
  MovementsTab,
  OverviewTab,
  SimilarTab,
} from "./VehicleTabs";

/** Photos with the price and the key facts beside them */
const TOP =
  "grid grid-cols-1 items-start gap-5 lg:grid-cols-[20rem_minmax(0,1fr)] xl:grid-cols-[26rem_minmax(0,1fr)]";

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
          <div className={TOP}>
            <Skeleton className="aspect-[4/3]" />
            <Skeleton className="h-72" />
          </div>
        )}
      </Container>
    );
  }

  const margin = marginOf(vehicle.sellingPrice, vehicle.purchasePrice);
  const minimumPrice = (vehicle.data as Motorcycle).minimumPrice;
  const note = NOTES[vehicle.status ?? ""];

  return (
    <Container>
      <PageHeader
        back={{ href: path, label: title }}
        title={vehicle.name}
        meta={
          <>
            <StatusBadge status={vehicle.status} />
            <span className="font-mono">
              {vehicle.registrationNumber || "No number plate"}
            </span>
          </>
        }
        actions={
          <ActionBar
            allowedActions={vehicle.allowedActions}
            disabled={setStatus.isPending}
            handlers={{
              CREATE_RESERVATION: () => setDialog("reserve"),
              CREATE_INQUIRY: () => setDialog("lead"),
              CREATE_INSPECTION: () => router.push(newInspectionPath(kind, id)),
              EDIT: () => router.push(`${vehiclePath(kind, id)}/edit`),
              MOVE: () => setDialog("move"),
              DELETE: () => setDialog("delete"),
            }}
            onChangeStatus={(status) => setStatus.mutate(status)}
          >
            {/* The API cannot share motorcycles */}
            {kind === "car" && <ShareAccess type="CAR" id={id} />}
          </ActionBar>
        }
      />
      {note && (
        <Note>
          {note}{" "}
          {holding && (
            <Link
              href={`/reservations/${holding.id}`}
              className="text-link font-medium underline underline-offset-4"
            >
              Open the reservation
            </Link>
          )}
        </Note>
      )}

      <div className={TOP}>
        <PhotoGallery kind={kind} name={vehicle.name} photos={vehicle.photos} />
        <div className="flex min-w-0 flex-col gap-5">
          <SectionCard title="Price">
            <div className="flex flex-wrap items-center gap-x-10 gap-y-5">
              <div>
                <p className="text-3xl font-semibold tracking-tight tabular-nums">
                  {formatMoney(vehicle.sellingPrice)}
                </p>
                <p className="text-muted-foreground mt-1 text-xs font-medium">
                  Selling price
                  {minimumPrice != null &&
                    `, at least ${formatMoney(minimumPrice)}`}
                </p>
              </div>
              {can("inventory:value") && (
                <Facts
                  className="min-w-0 flex-1 basis-80"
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
              )}
            </div>
          </SectionCard>
          <SectionCard title="Key facts">
            <Facts items={factsOf(vehicle)} />
          </SectionCard>
        </div>
      </div>

      <RecordTabs
        tabs={[
          {
            key: "overview",
            label: "Overview",
            content: <OverviewTab vehicle={vehicle} />,
          },
          ...(can("inspections:read")
            ? [
                {
                  key: "inspections",
                  label: "Inspections",
                  content: <InspectionsTab vehicle={vehicle} />,
                },
              ]
            : []),
          {
            key: "movements",
            label: "Movements",
            content: <MovementsTab vehicle={vehicle} />,
          },
          {
            key: "documents",
            label: vehicle.documents.length
              ? `Documents (${vehicle.documents.length})`
              : "Documents",
            content: <DocumentsTab vehicle={vehicle} />,
          },
          ...(similar.length > 0
            ? [
                {
                  key: "similar",
                  label: "Similar",
                  content: <SimilarTab vehicle={vehicle} />,
                },
              ]
            : []),
        ]}
      />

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
