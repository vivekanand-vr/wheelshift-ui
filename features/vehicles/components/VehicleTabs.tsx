"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, FileText, MapPin } from "lucide-react";
import { ErrorState, StatusBadge } from "@/components/common";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { vehiclePath } from "@/lib/constants/vehicles";
import { formatField, type FieldDef } from "@/lib/fields";
import {
  formatDate,
  formatDateTime,
  formatMoney,
  formatNumber,
} from "@/lib/format";
import { useFileDetails, useMovements, useSimilarVehicles } from "../api";
import { VEHICLE_FIELDS } from "../fields";
import type { Car, Motorcycle, Vehicle } from "../types";
import { VehiclePhoto } from "./VehiclePhoto";

export function Facts({
  items,
}: {
  items: { label: string; value: ReactNode }[];
}) {
  return (
    <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map(({ label, value }) => (
        <div key={label} className="min-w-0">
          <dt className="text-muted-foreground text-xs">{label}</dt>
          <dd className="text-sm font-medium break-words">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

const Quiet = ({ children }: { children: ReactNode }) => (
  <Card className="text-muted-foreground items-center p-8 text-sm">
    {children}
  </Card>
);

const EXPIRY_FLAGS: Record<string, keyof Motorcycle> = {
  insuranceExpiryDate: "isInsuranceExpired",
  pollutionCertificateExpiry: "isPollutionCertificateExpired",
};

/** Condition, specs and features. Groups without any value are left out. */
export function OverviewTab({ vehicle }: { vehicle: Vehicle }) {
  const data = vehicle.data as unknown as Record<string, unknown>;
  const features = Object.entries((vehicle.data as Car).features ?? {});
  // The mileage is already among the key facts
  const hasValue = ({ name }: FieldDef) =>
    name !== "mileageKm" && data[name] != null && data[name] !== "";

  const show = (field: FieldDef) => {
    const text = formatField(field, data[field.name]);
    if (data[EXPIRY_FLAGS[field.name]]) {
      return <span className="text-destructive">{text} (expired)</span>;
    }
    return field.type === "textarea" ? (
      <span className="whitespace-pre-line">{text}</span>
    ) : (
      text
    );
  };

  const groups = VEHICLE_FIELDS[vehicle.kind].specs
    .map(({ title, fields }) => ({ title, fields: fields.filter(hasValue) }))
    .filter(({ fields }) => fields.length > 0);

  if (groups.length === 0 && features.length === 0) {
    return <Quiet>No specs have been entered yet</Quiet>;
  }

  return (
    <div className="space-y-4">
      {groups.map(({ title, fields }) => {
        const long = fields.filter(({ type }) => type === "textarea");
        return (
          <Card key={title} className="gap-4 p-5">
            <h2 className="font-semibold">{title}</h2>
            <Facts
              items={fields
                .filter(({ type }) => type !== "textarea")
                .map((field) => ({ label: field.label, value: show(field) }))}
            />
            {long.map((field) => (
              <div key={field.name}>
                <p className="text-muted-foreground text-xs">{field.label}</p>
                <p className="text-sm">{show(field)}</p>
              </div>
            ))}
          </Card>
        );
      })}
      {features.length > 0 && (
        <Card className="gap-4 p-5">
          <h2 className="font-semibold">Features</h2>
          <Facts items={features.map(([label, value]) => ({ label, value }))} />
        </Card>
      )}
    </div>
  );
}

export function MovementsTab({ vehicle }: { vehicle: Vehicle }) {
  const { data, error, refetch } = useMovements(vehicle.kind, vehicle.id);

  if (error) {
    return (
      <ErrorState error={error} noun="movements" onRetry={() => refetch()} />
    );
  }
  if (!data) return <Skeleton className="h-40" />;
  if (data.content.length === 0) {
    return <Quiet>This vehicle has not been moved yet</Quiet>;
  }

  return (
    <Card className="p-5">
      <ol className="border-l pl-6">
        {data.content.map((move) => (
          <li key={move.id} className="relative pb-6 last:pb-0">
            <span className="bg-background text-muted-foreground absolute top-0 -left-9 rounded-full border p-1">
              <MapPin className="h-3.5 w-3.5" />
            </span>
            <p className="flex flex-wrap items-center gap-1.5 text-sm font-medium">
              {move.fromLocationName ?? "No location"}
              <ArrowRight className="h-4 w-4" aria-label="to" />
              {move.toLocationName}
            </p>
            <p className="text-muted-foreground text-xs">
              {formatDateTime(move.movedAt)}
              {move.movedByName && ` by ${move.movedByName}`}
            </p>
          </li>
        ))}
      </ol>
    </Card>
  );
}

const megabytes = (bytes = 0) =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

export function DocumentsTab({ vehicle }: { vehicle: Vehicle }) {
  const { documents } = vehicle;
  const { data: details } = useFileDetails(documents.map((d) => d.fileId));

  if (documents.length === 0) return <Quiet>No documents</Quiet>;

  return (
    <Card className="gap-0 divide-y p-0">
      {documents.map((file, index) => {
        const detail = details?.find(({ fileId }) => fileId === file.fileId);
        return (
          <a
            key={file.fileId}
            href={file.url}
            target="_blank"
            rel="noreferrer"
            className="hover:bg-accent flex items-center gap-3 px-5 py-3"
          >
            <FileText className="text-muted-foreground h-5 w-5 shrink-0" />
            <span className="min-w-0 flex-1 truncate text-sm font-medium">
              {detail?.originalFilename ?? `Document ${index + 1}`}
            </span>
            {detail && (
              <span className="text-muted-foreground text-xs">
                {megabytes(detail.fileSize)}, {formatDate(detail.createdAt)}
              </span>
            )}
          </a>
        );
      })}
    </Card>
  );
}

export function SimilarTab({ vehicle }: { vehicle: Vehicle }) {
  const { data = [] } = useSimilarVehicles(vehicle.kind, vehicle.id);

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {data.map((item) => (
        <Link
          key={item.id}
          href={vehiclePath(vehicle.kind, item.id)}
          className="bg-card hover:bg-accent flex gap-4 rounded-xl border p-4 shadow-sm"
        >
          <VehiclePhoto
            kind={vehicle.kind}
            url={item.primaryImageUrl}
            className="h-20 w-28"
          />
          <div className="min-w-0 space-y-1 text-sm">
            <p className="font-medium">
              {[item.year, item.make, item.model, item.variant]
                .filter(Boolean)
                .join(" ")}
            </p>
            <p className="flex flex-wrap items-center gap-2">
              {formatMoney(item.sellingPrice)}
              <StatusBadge status={item.status} />
            </p>
            {item.score != null && (
              <p className="text-xs font-medium">
                {formatNumber(Math.round(item.score * 100))}% match
              </p>
            )}
            {item.reason && (
              <p className="text-muted-foreground text-xs">{item.reason}</p>
            )}
          </div>
        </Link>
      ))}
    </div>
  );
}
