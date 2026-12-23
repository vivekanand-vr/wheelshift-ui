"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { ErrorState } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { Vehicle } from "@/features/vehicles/types";
import {
  inspectionPath,
  newInspectionPath,
  VEHICLE_KINDS,
} from "@/lib/constants/vehicles";
import { formatDate, formatMoney } from "@/lib/format";
import { useVehicleInspections } from "../api";
import type { Inspection } from "../types";
import { ResultBadge } from "./ResultBadge";

function Row({ inspection }: { inspection: Inspection }) {
  const { kind, id, date, inspectorName, passed, repairCost } = inspection;
  return (
    <Link
      href={inspectionPath(kind, id)}
      className="hover:bg-accent flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3 text-sm"
    >
      <ResultBadge passed={passed} />
      <span className="font-medium">{formatDate(date)}</span>
      {inspectorName && (
        <span className="text-muted-foreground">by {inspectorName}</span>
      )}
      {repairCost != null && (
        <span className="ml-auto tabular-nums">
          {formatMoney(repairCost)} repairs
        </span>
      )}
    </Link>
  );
}

/** The inspections of one vehicle, on its detail page */
export function InspectionsTab({ vehicle }: { vehicle: Vehicle }) {
  const { kind, id, allowedActions } = vehicle;
  const { data, error, refetch } = useVehicleInspections(kind, id);

  if (error) {
    return (
      <ErrorState error={error} noun="inspections" onRetry={() => refetch()} />
    );
  }
  if (!data) return <Skeleton className="h-40" />;

  const [latest, ...earlier] = data.content;
  const newButton = allowedActions.includes("CREATE_INSPECTION") && (
    <Button asChild variant="outline">
      <Link href={newInspectionPath(kind, id)}>
        <Plus />
        New inspection
      </Link>
    </Button>
  );

  if (!latest) {
    return (
      <Card className="text-muted-foreground items-center gap-4 p-8 text-sm">
        This {VEHICLE_KINDS[kind].noun} has not been inspected yet
        {newButton}
      </Card>
    );
  }

  return (
    <Card className="gap-0 overflow-hidden p-0">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <h2 className="font-semibold">Latest inspection</h2>
        {newButton}
      </div>
      <div className="border-t">
        <Row inspection={latest} />
      </div>
      {earlier.length > 0 && (
        <>
          <h2 className="border-t px-5 py-4 font-semibold">
            Earlier inspections
          </h2>
          <div className="divide-y border-t">
            {earlier.map((inspection) => (
              <Row key={inspection.id} inspection={inspection} />
            ))}
          </div>
        </>
      )}
    </Card>
  );
}
