"use client";

import type { VehicleKind } from "@/lib/constants/vehicles";
import { useVehicle } from "../api";
import { VehiclePhoto } from "./VehiclePhoto";

interface VehicleCellProps {
  kind: VehicleKind;
  id: number;
  /** Shown while the name loads, or when it cannot be read */
  vin?: string;
}

/** Photo and name of a vehicle, for records that hold only its id and VIN. */
export function VehicleCell({ kind, id, vin }: VehicleCellProps) {
  const { data: vehicle } = useVehicle(kind, id);
  return (
    <div className="flex items-center gap-3">
      <VehiclePhoto
        kind={kind}
        url={vehicle?.photos[0]?.url}
        className="h-11 w-16"
      />
      <div className="min-w-0">
        <div className="font-medium">{vehicle?.name || vin}</div>
        {vehicle?.name && (
          <div className="text-muted-foreground font-mono text-xs">
            {vehicle.registrationNumber || vin}
          </div>
        )}
      </div>
    </div>
  );
}
