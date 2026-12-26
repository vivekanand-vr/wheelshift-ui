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
          icon={<Warehouse />}
          title="No locations yet"
          description="Vehicles are kept at a location, so add one first."
          action={addButton}
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {!locations &&
            Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-72 rounded-xl" />
            ))}
          {locations?.map((location) => (
            <Card
              key={location.id}
              className="hover:border-primary/40 gap-0 overflow-hidden p-0 transition-[border-color,box-shadow] hover:shadow-md"
            >
              <Link
                href={`/locations/${location.id}`}
                className="focus-visible:ring-ring/50 flex h-full flex-col rounded-[inherit] transition-colors outline-none focus-visible:ring-[3px]"
              >
                <div className="bg-accent text-link flex h-32 items-center justify-center">
                  {location.locationImageUrl ? (
                    // Signed URLs expire, so the image optimiser must not cache them
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={location.locationImageUrl}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Warehouse className="size-10" aria-hidden />
                  )}
                </div>
                <div className="flex flex-1 flex-col gap-4 p-5">
                  <div className="flex-1">
                    <h2 className="text-base font-semibold">{location.name}</h2>
                    <p className="text-muted-foreground text-sm">
                      {location.address}
                    </p>
                  </div>
                  <CapacityBar location={location} />
                  {(location.contactPerson || location.contactNumber) && (
                    <p className="text-muted-foreground flex items-center gap-2 text-sm">
                      <Phone className="size-4 shrink-0" />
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
