"use client";

import { useState } from "react";
import { ErrorState } from "@/components/common";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useLocations } from "@/features/locations/api";
import { CapacityBar } from "@/features/locations/components/CapacityBar";
import { cn } from "@/lib/utils";
import { useMoveVehicle } from "../api";
import type { Vehicle } from "../types";

interface MoveVehicleDialogProps {
  vehicle: Vehicle;
  onClose: () => void;
}

export function MoveVehicleDialog({
  vehicle,
  onClose,
}: MoveVehicleDialogProps) {
  const { data: locations, error, refetch } = useLocations();
  const { mutateAsync: move, isPending } = useMoveVehicle(
    vehicle.kind,
    vehicle.id
  );
  const [chosenId, setChosenId] = useState<number>();

  const others = locations?.filter(({ id }) => id !== vehicle.locationId);
  // A location can fill up while the dialog is open
  const chosen = others?.find(
    ({ id, availableCapacity }) => id === chosenId && availableCapacity !== 0
  );

  const confirm = async () => {
    if (!chosen) return;
    try {
      await move({ locationId: chosen.id, name: chosen.name });
      onClose();
    } catch {
      // The reason is in a toast; another location can be chosen
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !isPending && onClose()}>
      <DialogContent className="flex max-h-[85vh] flex-col">
        <DialogHeader>
          <DialogTitle>Move {vehicle.name}</DialogTitle>
          <DialogDescription>
            {vehicle.locationName
              ? `Now at ${vehicle.locationName}`
              : "Not at a location yet"}
          </DialogDescription>
        </DialogHeader>

        <div
          role="radiogroup"
          aria-label="New location"
          className="-mx-1 min-h-0 flex-1 space-y-2 overflow-y-auto p-1"
        >
          {error && (
            <ErrorState
              error={error}
              noun="locations"
              onRetry={() => refetch()}
            />
          )}
          {!locations &&
            !error &&
            Array.from({ length: 3 }, (_, index) => (
              <Skeleton key={index} className="h-24" />
            ))}
          {others?.length === 0 && (
            <p className="text-muted-foreground py-6 text-center text-sm">
              There is no other location.
            </p>
          )}
          {others?.map((location) => {
            const isFull = location.availableCapacity === 0;
            const isChosen = location.id === chosen?.id;
            return (
              <button
                key={location.id}
                type="button"
                role="radio"
                aria-checked={isChosen}
                disabled={isFull || isPending}
                onClick={() => setChosenId(location.id)}
                className={cn(
                  "focus-visible:ring-ring/50 w-full space-y-2 rounded-md border p-3 text-left outline-none focus-visible:ring-[3px]",
                  isFull ? "opacity-60" : "hover:bg-accent/40 cursor-pointer",
                  isChosen &&
                    "border-primary-600 ring-primary-600 dark:border-primary-500 dark:ring-primary-500 ring-1"
                )}
              >
                <span className="block text-sm font-medium">
                  {location.name}
                </span>
                <CapacityBar location={location} />
              </button>
            );
          })}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isPending}>
            Cancel
          </Button>
          <Button onClick={confirm} disabled={!chosen || isPending}>
            {isPending
              ? "Moving…"
              : chosen
                ? `Move to ${chosen.name}`
                : "Choose a location"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
