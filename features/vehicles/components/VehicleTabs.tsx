"use client";

import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import {
  ErrorState,
  Facts,
  FileList,
  QuietCard,
  SectionCard,
  StatusBadge,
} from "@/components/common";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { vehiclePath } from "@/lib/constants/vehicles";
import { formatField, type FieldDef } from "@/lib/fields";
import { formatDateTime, formatMoney, formatNumber } from "@/lib/format";
import { useMovements, useSimilarVehicles } from "../api";
import { VEHICLE_FIELDS } from "../fields";
import type { Car, Motorcycle, Vehicle } from "../types";
import { VehiclePhoto } from "./VehiclePhoto";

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
    return <QuietCard>No specs have been entered yet</QuietCard>;
  }

  return (
    <div className="space-y-5">
      {groups.map(({ title, fields }) => {
        const long = fields.filter(({ type }) => type === "textarea");
        return (
          <SectionCard key={title} title={title}>
            <Facts
              items={fields
                .filter(({ type }) => type !== "textarea")
                .map((field) => ({ label: field.label, value: show(field) }))}
            />
            {long.map((field) => (
              <div key={field.name} className="space-y-1">
                <p className="text-muted-foreground text-xs font-medium">
                  {field.label}
                </p>
                <p className="max-w-prose text-sm">{show(field)}</p>
              </div>
            ))}
          </SectionCard>
        );
      })}
      {features.length > 0 && (
        <SectionCard title="Features">
          <Facts items={features.map(([label, value]) => ({ label, value }))} />
        </SectionCard>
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
    return <QuietCard>This vehicle has not been moved yet</QuietCard>;
  }

  return (
    <Card className="p-5">
      <ol className="border-l pl-6">
        {data.content.map((move) => (
          <li key={move.id} className="relative pb-6 last:pb-0">
            <span className="bg-accent text-link ring-card absolute top-0 -left-9 rounded-full p-1.5 ring-4">
              <MapPin className="size-3" />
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

export function DocumentsTab({ vehicle }: { vehicle: Vehicle }) {
  const { documents } = vehicle;
  return documents.length === 0 ? (
    <QuietCard>No documents</QuietCard>
  ) : (
    <Card className="overflow-hidden p-0">
      <FileList files={documents} />
    </Card>
  );
}

export function SimilarTab({ vehicle }: { vehicle: Vehicle }) {
  const { data = [] } = useSimilarVehicles(vehicle.kind, vehicle.id);

  return (
    <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
      {data.map((item) => (
        <Link
          key={item.id}
          href={vehiclePath(vehicle.kind, item.id)}
          className="bg-card hover:border-primary/40 hover:bg-accent focus-visible:ring-ring/50 flex gap-4 rounded-xl border p-4 shadow-xs transition-colors outline-none focus-visible:ring-[3px]"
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
              <p className="text-link text-xs font-medium">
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
