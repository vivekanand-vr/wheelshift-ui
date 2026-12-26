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
  SectionCard,
} from "@/components/common";
import { Button } from "@/components/ui/button";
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
    <Container>
      <PageHeader
        back={{ href: "/locations", label: "Locations" }}
        title={location.name}
        description={location.address}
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
                  variant="destructive-outline"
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

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <SectionCard title="Space">
          <CapacityBar location={location} />
        </SectionCard>
        <SectionCard title="Contact">
          <div className="flex flex-1 items-center justify-between gap-4">
            <div className="min-w-0">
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
                <a
                  href={`tel:${location.contactNumber.replace(/[^+\d]/g, "")}`}
                >
                  <Phone />
                  Call
                </a>
              </Button>
            )}
          </div>
        </SectionCard>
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
