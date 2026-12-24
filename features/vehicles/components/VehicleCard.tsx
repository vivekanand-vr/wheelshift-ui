import { MaybeLink, SideCard, StatusBadge } from "@/components/common";
import { vehiclePath } from "@/lib/constants/vehicles";
import { formatMoney } from "@/lib/format";
import type { VehicleSummary } from "../types";
import { summaryKind } from "../utils";
import { VehicleSummaryCell } from "./VehicleCell";

/** The vehicle on the page of a lead, a reservation or a sale */
export function VehicleCard({ vehicle }: { vehicle?: VehicleSummary }) {
  if (!vehicle?.id) return null;
  return (
    <SideCard title="Vehicle">
      <MaybeLink
        href={vehiclePath(summaryKind(vehicle), vehicle.id)}
        className="-mx-2 rounded-md px-2 py-1"
      >
        <VehicleSummaryCell vehicle={vehicle} />
      </MaybeLink>
      <div className="flex items-center justify-between gap-3">
        <span className="font-medium tabular-nums">
          {formatMoney(vehicle.sellingPrice)}
        </span>
        <StatusBadge status={vehicle.status} />
      </div>
    </SideCard>
  );
}
