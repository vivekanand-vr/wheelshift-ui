"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink, FileText, Pencil, Trash2 } from "lucide-react";
import {
  BackLink,
  ConfirmationDialog,
  Container,
  ErrorState,
  MaybeLink,
  PageHeader,
  StatusBadge,
} from "@/components/common";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useSetVehicleStatus, useVehicle } from "@/features/vehicles/api";
import { PhotoViewer } from "@/features/vehicles/components/PhotoViewer";
import { VehicleCell } from "@/features/vehicles/components/VehicleCell";
import { Facts } from "@/features/vehicles/components/VehicleTabs";
import { useFileDetails } from "@/hooks/useFileDetails";
import {
  inspectionPath,
  RATINGS,
  VEHICLE_KINDS,
  vehiclePath,
  type VehicleKind,
} from "@/lib/constants/vehicles";
import { formatField, type FieldDef } from "@/lib/fields";
import { enumLabel, formatDate, formatMoney } from "@/lib/format";
import { useCan } from "@/lib/rbac";
import { useDeleteInspection, useInspection } from "../api";
import { INSPECTION_FIELDS } from "../fields";
import { isWebLink } from "../form";
import type { CarInspection, Inspection } from "../types";
import { ResultBadge } from "./ResultBadge";

/** The filled-in fields of one part of the form */
function FieldsCard({
  title,
  fields,
  inspection,
}: {
  title: string;
  fields: FieldDef[];
  inspection: Inspection;
}) {
  const data = inspection.data as unknown as Record<string, unknown>;
  const filled = fields.filter(
    ({ name }) => data[name] != null && data[name] !== ""
  );
  const short = filled.filter(({ type }) => type !== "textarea");
  const long = filled.filter(({ type }) => type === "textarea");

  return (
    <Card className="gap-4 p-5">
      <h2 className="font-semibold">{title}</h2>
      {filled.length === 0 && (
        <p className="text-muted-foreground text-sm">Nothing noted</p>
      )}
      {long.map((field) => (
        <div key={field.name}>
          <p className="text-muted-foreground text-xs">{field.label}</p>
          <p className="text-sm break-words whitespace-pre-line">
            {String(data[field.name])}
          </p>
        </div>
      ))}
      {short.length > 0 && (
        <Facts
          items={short.map((field) => ({
            label: field.label,
            value:
              field.options === RATINGS ? (
                <StatusBadge status={String(data[field.name])} />
              ) : (
                formatField(field, data[field.name])
              ),
          }))}
        />
      )}
    </Card>
  );
}

/** Result first, and what to do about a failed one */
function ResultCard({ inspection }: { inspection: Inspection }) {
  const { kind, vehicleId, passed, overallCondition, repairCost } = inspection;
  const { data: vehicle } = useVehicle(kind, vehicleId);
  const setStatus = useSetVehicleStatus(kind, vehicleId);
  const offerMaintenance =
    passed === false &&
    vehicle?.allowedActions.includes("CHANGE_STATUS:MAINTENANCE");

  return (
    <Card className="gap-4 p-5">
      <Facts
        items={[
          { label: "Result", value: <ResultBadge passed={passed} /> },
          ...(overallCondition
            ? [
                {
                  label: "Overall condition",
                  value: <StatusBadge status={overallCondition} />,
                },
              ]
            : []),
          { label: "Estimated repair cost", value: formatMoney(repairCost) },
        ]}
      />
      {offerMaintenance && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
          <p className="text-sm">
            This {VEHICLE_KINDS[kind].noun} is still{" "}
            {enumLabel(vehicle?.status).toLowerCase()}. Take it off sale until
            it is repaired?
          </p>
          <Button
            variant="outline"
            disabled={setStatus.isPending}
            onClick={() => setStatus.mutate("MAINTENANCE")}
          >
            Move to maintenance
          </Button>
        </div>
      )}
    </Card>
  );
}

function PhotosCard({ inspection }: { inspection: Inspection }) {
  const { photos, date } = inspection;
  const [open, setOpen] = useState<number>();
  return (
    <Card className="gap-4 p-5">
      <h2 className="font-semibold">Photos</h2>
      {photos.length === 0 ? (
        <p className="text-muted-foreground text-sm">No photos</p>
      ) : (
        <div className="grid grid-cols-3 gap-2 lg:grid-cols-2">
          {photos.map((photo, index) => (
            <button
              key={photo.fileId}
              type="button"
              aria-label={`Open photo ${index + 1} of ${photos.length}`}
              onClick={() => setOpen(index)}
              className="focus-visible:ring-ring/50 aspect-[4/3] cursor-zoom-in overflow-hidden rounded-md border outline-none focus-visible:ring-[3px]"
            >
              {/* Signed URLs expire, so the image optimiser must not cache them */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.url}
                alt=""
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
      {open !== undefined && (
        <PhotoViewer
          name={`Inspection of ${formatDate(date)}`}
          photos={photos}
          index={open}
          onSelect={setOpen}
          onClose={() => setOpen(undefined)}
        />
      )}
    </Card>
  );
}

function ReportCard({ inspection }: { inspection: Inspection }) {
  const [file] = inspection.report;
  const { data: details } = useFileDetails(file ? [file.fileId] : []);
  const link = (inspection.data as CarInspection).reportUrl;
  const linkClass =
    "flex items-center gap-2 text-sm font-medium break-all underline-offset-4 hover:underline";
  if (!file && !link) return null;

  return (
    <Card className="gap-3 p-5">
      <h2 className="font-semibold">Report</h2>
      {file && (
        <a
          href={file.url}
          target="_blank"
          rel="noreferrer"
          className={linkClass}
        >
          <FileText className="text-muted-foreground h-5 w-5 shrink-0" />
          {details?.[0]?.originalFilename ?? "Report file"}
        </a>
      )}
      {link &&
        (isWebLink(link) ? (
          <a href={link} target="_blank" rel="noreferrer" className={linkClass}>
            <ExternalLink className="text-muted-foreground h-5 w-5 shrink-0" />
            {link}
          </a>
        ) : (
          <p className="text-sm break-all">{link}</p>
        ))}
    </Card>
  );
}

interface InspectionDetailProps {
  kind: VehicleKind;
  id: number;
}

export function InspectionDetail({ kind, id }: InspectionDetailProps) {
  const router = useRouter();
  const can = useCan();
  const { data: inspection, error, refetch } = useInspection(kind, id);
  const remove = useDeleteInspection(kind, id);
  const [confirming, setConfirming] = useState(false);
  const list = kind === "car" ? "/inspections" : "/inspections/motorcycles";

  if (!inspection) {
    return (
      <Container>
        <BackLink href={list} label="Inspections" />
        {error ? (
          <ErrorState
            error={error}
            noun="this inspection"
            onRetry={() => refetch()}
          />
        ) : (
          <Skeleton className="h-96" />
        )}
      </Container>
    );
  }

  const fields = INSPECTION_FIELDS[kind];
  // The result card already shows these
  const notes = fields.result.filter(({ type }) => type === "textarea");
  const { vehicleId, vin, date, inspectorName } = inspection;

  return (
    <Container>
      <BackLink href={list} label="Inspections" />
      <PageHeader
        title={`${enumLabel(VEHICLE_KINDS[kind].noun)} inspection`}
        description={[formatDate(date), inspectorName && `by ${inspectorName}`]
          .filter(Boolean)
          .join(" ")}
        actions={
          <>
            {can("inspections:update") && (
              <Button asChild variant="outline">
                <Link href={`${inspectionPath(kind, id)}/edit`}>
                  <Pencil />
                  Edit
                </Link>
              </Button>
            )}
            {can("inspections:delete") && (
              <Button variant="destructive" onClick={() => setConfirming(true)}>
                <Trash2 />
                Delete
              </Button>
            )}
          </>
        }
      />

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          <ResultCard inspection={inspection} />
          <FieldsCard
            title="Checklist"
            fields={fields.checklist}
            inspection={inspection}
          />
          <FieldsCard
            title="Repairs"
            // The cost is in the result card
            fields={fields.repairs.filter(({ type }) => type !== "money")}
            inspection={inspection}
          />
          {notes.length > 0 && (
            <FieldsCard title="Notes" fields={notes} inspection={inspection} />
          )}
        </div>
        <div className="space-y-4">
          <MaybeLink
            href={vehiclePath(kind, vehicleId)}
            className="block rounded-xl"
          >
            <Card className="hover:bg-accent p-5 transition-colors">
              <VehicleCell kind={kind} id={vehicleId} vin={vin} />
            </Card>
          </MaybeLink>
          <PhotosCard inspection={inspection} />
          <ReportCard inspection={inspection} />
        </div>
      </div>

      <ConfirmationDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        title="Delete this inspection?"
        description="It disappears from the history of the vehicle. This cannot be undone."
        confirmText="Delete inspection"
        isLoading={remove.isPending}
        onConfirm={async () => {
          try {
            await remove.mutateAsync();
            router.replace(list);
          } catch {
            setConfirming(false); // the reason is in the toast
          }
        }}
      />
    </Container>
  );
}
