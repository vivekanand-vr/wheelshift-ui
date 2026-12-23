"use client";

import { useState } from "react";
import Link from "next/link";
import { Phone, Plus, Warehouse } from "lucide-react";
import {
  Container,
  EmptyState,
  ErrorState,
  PageHeader,
} from "@/components/common";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Can } from "@/lib/rbac";
import { useLocations } from "../api";
import { CapacityBar } from "./CapacityBar";
import { LocationFormDialog } from "./LocationFormDialog";

export function LocationsFeature() {
  const { data: locations, error, refetch } = useLocations();
  const [adding, setAdding] = useState(false);

  const addButton = (
    <Can permission="storage:create">
      <Button onClick={() => setAdding(true)}>
        <Plus />
        Add location
      </Button>
    </Can>
  );

  return (
    <Container>
      <PageHeader
        title="Locations"
        description="Where vehicles are kept, and the space that is left"
        actions={addButton}
      />

      {error ? (
        <ErrorState error={error} noun="locations" onRetry={() => refetch()} />
      ) : locations?.length === 0 ? (
        <EmptyState
          icon={<Warehouse className="h-10 w-10" />}
          title="No locations yet"
          description="Vehicles are kept at a location, so add one first."
          action={addButton}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {!locations &&
            Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-72 rounded-xl" />
            ))}
          {locations?.map((location) => (
            <Card key={location.id} className="gap-0 overflow-hidden p-0">
              <Link
                href={`/locations/${location.id}`}
                className="hover:bg-accent/50 focus-visible:ring-ring/50 flex h-full flex-col rounded-[inherit] transition-colors outline-none focus-visible:ring-[3px]"
              >
                <div className="bg-muted text-muted-foreground flex h-32 items-center justify-center">
                  {location.locationImageUrl ? (
                    // Signed URLs expire, so the image optimiser must not cache them
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={location.locationImageUrl}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Warehouse className="h-10 w-10" />
                  )}
                </div>
                <div className="flex flex-1 flex-col gap-4 p-5">
                  <div className="flex-1">
                    <h2 className="font-semibold">{location.name}</h2>
                    <p className="text-muted-foreground text-sm">
                      {location.address}
                    </p>
                  </div>
                  <CapacityBar location={location} />
                  {(location.contactPerson || location.contactNumber) && (
                    <p className="text-muted-foreground flex items-center gap-2 text-sm">
                      <Phone className="h-4 w-4 shrink-0" />
                      {[location.contactPerson, location.contactNumber]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                  )}
                </div>
              </Link>
            </Card>
          ))}
        </div>
      )}

      {adding && <LocationFormDialog onClose={() => setAdding(false)} />}
    </Container>
  );
}
