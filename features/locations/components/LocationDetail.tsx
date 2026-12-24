"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Pencil, Phone, Trash2 } from "lucide-react";
import {
  BackLink,
  ConfirmationDialog,
  Container,
  ErrorState,
  LinkTabs,
  PageHeader,
} from "@/components/common";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { VehicleList } from "@/features/vehicles/components/VehicleList";
import { formatNumber } from "@/lib/format";
import { Can } from "@/lib/rbac";
import { useDeleteLocation, useLocation } from "../api";
import { CapacityBar } from "./CapacityBar";
import { LocationFormDialog } from "./LocationFormDialog";

export function LocationDetail({ id }: { id: number }) {
  const router = useRouter();
  const kind =
    useSearchParams().get("type") === "motorcycle" ? "motorcycle" : "car";
  const { data: location, error, refetch } = useLocation(id);
  const { mutateAsync: remove, isPending: isDeleting } = useDeleteLocation();
  const [dialog, setDialog] = useState<"edit" | "delete">();
  const close = () => setDialog(undefined);

  if (!location) {
    return (
      <Container>
        <BackLink href="/locations" label="Locations" />
        {error ? (
          <ErrorState
            error={error}
            noun="this location"
            onRetry={() => refetch()}
          />
        ) : (
          <Skeleton className="h-64 rounded-xl" />
        )}
      </Container>
    );
  }

  const isEmpty = !location.currentVehicleCount;

  return (
    <Container className="space-y-6">
      <div>
        <BackLink href="/locations" label="Locations" />
        <PageHeader
          title={location.name}
          description={location.address}
          className="mb-0"
          actions={
            <>
              <Can permission="storage:update">
                <Button variant="outline" onClick={() => setDialog("edit")}>
                  <Pencil />
                  Edit
                </Button>
              </Can>
              {isEmpty && (
                <Can permission="storage:delete">
                  <Button
                    variant="destructive"
                    onClick={() => setDialog("delete")}
                  >
                    <Trash2 />
                    Delete
                  </Button>
                </Can>
              )}
            </>
          }
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="justify-center p-5 lg:col-span-2">
          <CapacityBar location={location} />
        </Card>
        <Card className="flex-row items-center justify-between gap-4 p-5">
          <div>
            <p className="text-muted-foreground text-xs">Contact</p>
            <p className="font-medium">
              {location.contactPerson || "No contact person"}
            </p>
            {location.contactNumber && (
              <p className="text-muted-foreground text-sm">
                {location.contactNumber}
              </p>
            )}
          </div>
          {location.contactNumber && (
            <Button asChild variant="outline">
              <a href={`tel:${location.contactNumber.replace(/[^+\d]/g, "")}`}>
                <Phone />
                Call
              </a>
            </Button>
          )}
        </Card>
      </div>

      <LinkTabs
        label="Vehicles at this location"
        tabs={[
          {
            href: `/locations/${id}`,
            label: `Cars (${formatNumber(location.currentCarCount ?? 0)})`,
            active: kind === "car",
          },
          {
            href: `/locations/${id}?type=motorcycle`,
            label: `Motorcycles (${formatNumber(location.currentMotorcycleCount ?? 0)})`,
            active: kind === "motorcycle",
          },
        ]}
      />
      <VehicleList key={kind} kind={kind} locationId={id} />

      {dialog === "edit" && (
        <LocationFormDialog location={location} onClose={close} />
      )}
      <ConfirmationDialog
        open={dialog === "delete"}
        onClose={close}
        title={`Delete ${location.name}?`}
        description="The location is removed for good. This cannot be undone."
        confirmText="Delete location"
        isLoading={isDeleting}
        onConfirm={async () => {
          try {
            await remove(id);
            router.replace("/locations");
          } catch {
            close(); // the reason is in the toast
          }
        }}
      />
    </Container>
  );
}
