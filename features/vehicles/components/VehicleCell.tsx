"use client";

import type { VehicleKind } from "@/lib/constants/vehicles";
import { useVehicle } from "../api";
import type { VehicleSummary } from "../types";
import { summaryKind, summaryName } from "../utils";
import { VehiclePhoto } from "./VehiclePhoto";

interface VehicleLineProps {
  kind: VehicleKind;
  url?: string;
  name?: string;
  /** Number plate or VIN */
  code?: string;
}

function VehicleLine({ kind, url, name, code }: VehicleLineProps) {
  return (
    <div className="flex items-center gap-3">
      <VehiclePhoto kind={kind} url={url} className="h-11 w-16" />
      <div className="min-w-0">
        <div className="font-medium">{name || code}</div>
        {name && (
          <div className="text-muted-foreground font-mono text-xs">{code}</div>
        )}
      </div>
    </div>
  );
}

/** The vehicle of a record that carries a summary of it */
export function VehicleSummaryCell({ vehicle }: { vehicle?: VehicleSummary }) {
  return (
    <VehicleLine
      kind={summaryKind(vehicle)}
      url={vehicle?.primaryImageUrl}
      name={summaryName(vehicle)}
      code={vehicle?.registrationNumber || vehicle?.vinNumber}
    />
  );
}

interface VehicleCellProps {
  kind: VehicleKind;
  id: number;
  /** Shown while the name loads, or when it cannot be read */
  vin?: string;
}

/** Loads the vehicle, for records that hold only its id and VIN. */
export function VehicleCell({ kind, id, vin }: VehicleCellProps) {
  const { data: vehicle } = useVehicle(kind, id);
  return (
    <VehicleLine
      kind={kind}
      url={vehicle?.photos[0]?.url}
      name={vehicle?.name}
      code={vehicle?.registrationNumber || vin}
    />
  );
}
