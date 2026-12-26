import { MaybeLink, SectionCard, StatusBadge } from "@/components/common";
import { vehiclePath } from "@/lib/constants/vehicles";
import { formatMoney } from "@/lib/format";
import type { VehicleSummary } from "../types";
import { summaryKind } from "../utils";
import { VehicleSummaryCell } from "./VehicleCell";

/** The vehicle on the page of a lead, a reservation or a sale */
export function VehicleCard({ vehicle }: { vehicle?: VehicleSummary }) {
  if (!vehicle?.id) return null;
  return (
    <SectionCard title="Vehicle">
      <MaybeLink
        href={vehiclePath(summaryKind(vehicle), vehicle.id)}
        className="-mx-2 -my-1 rounded-md px-2 py-1"
      >
        <VehicleSummaryCell vehicle={vehicle} />
      </MaybeLink>
      <div className="flex items-center justify-between gap-3">
        <span className="text-lg font-semibold tabular-nums">
          {formatMoney(vehicle.sellingPrice)}
        </span>
        <StatusBadge status={vehicle.status} />
      </div>
    </SectionCard>
  );
}
