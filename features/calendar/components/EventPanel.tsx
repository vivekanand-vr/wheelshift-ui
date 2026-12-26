"use client";

import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import {
  ConfirmationDialog,
  ErrorState,
  FileList,
  MaybeLink,
  PanelFacts,
  SidePanel,
} from "@/components/common";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { VehicleSummaryCell } from "@/features/vehicles/components/VehicleCell";
import { summaryKind, toFiles } from "@/features/vehicles/utils";
import { vehiclePath } from "@/lib/constants/vehicles";
import { dayOf } from "@/lib/fields";
import { EMPTY, enumLabel, formatDate } from "@/lib/format";
import { useCan } from "@/lib/rbac";
import { cn } from "@/lib/utils";
import {
  useDeleteEvent,
  useEvent,
  useVehicleEvents,
  type CalendarEvent,
} from "../api";
import { nameOf, timesOf, TYPE_COLORS, typeOf } from "../utils";
import { EventFormDialog } from "./EventFormDialog";
import { EventCard } from "./EventItem";

interface EventPanelProps {
  id: number;
  onOpen: (id: number) => void;
  onClose: () => void;
}

export function EventPanel({ id, onOpen, onClose }: EventPanelProps) {
  const { data: event, error, refetch } = useEvent(id);

  if (event) {
    return <EventDetails event={event} onOpen={onOpen} onClose={onClose} />;
  }
  return (
    <SidePanel title="Appointment" onClose={onClose}>
      {error ? (
        <ErrorState
          error={error}
          noun="this appointment"
          onRetry={() => refetch()}
        />
      ) : (
        <Skeleton className="h-64" />
      )}
    </SidePanel>
  );
}

function EventDetails({
  event,
  onOpen,
  onClose,
}: Omit<EventPanelProps, "id"> & { event: CalendarEvent }) {
  const can = useCan();
  const remove = useDeleteEvent(event.id);
  const [dialog, setDialog] = useState<"edit" | "delete">();
  const close = () => setDialog(undefined);
  const others = useVehicleEvents(event, dayOf(event.startTime), event.id);
  const files = toFiles(event.attachmentFileIds, event.attachmentFileUrls);
  const { vehicle } = event;

  return (
    <SidePanel
      title={nameOf(event)}
      description={`${formatDate(event.startTime)}, ${timesOf(event)}`}
      onClose={onClose}
    >
      {(can("events:write") || can("events:delete")) && (
        <div className="flex flex-wrap gap-2">
          {can("events:write") && (
            <Button variant="outline" onClick={() => setDialog("edit")}>
              <Pencil />
              Edit
            </Button>
          )}
          {can("events:delete") && (
            <Button
              variant="destructive-outline"
              onClick={() => setDialog("delete")}
            >
              <Trash2 />
              Delete
            </Button>
          )}
        </div>
      )}
      <PanelFacts
        items={[
          {
            label: "Type",
            value: (
              <span className="inline-flex items-center gap-2">
                <span
                  className={cn(
                    "size-2.5 rounded-xs",
                    TYPE_COLORS[typeOf(event.type)]
                  )}
                />
                {enumLabel(event.type)}
              </span>
            ),
          },
          {
            label: "Client",
            value: event.clientName ? (
              <MaybeLink
                href={`/clients/${event.clientId}`}
                className="-mx-1 rounded-sm px-1"
              >
                {event.clientName}
              </MaybeLink>
            ) : (
              EMPTY
            ),
          },
          { label: "Place", value: event.location || EMPTY },
          {
            label: "Attendees",
            value: event.attendees?.length
              ? event.attendees.map(({ name }) => name).join(", ")
              : EMPTY,
          },
          {
            label: "Notes",
            value: (
              <span className="whitespace-pre-line">
                {event.notes || EMPTY}
              </span>
            ),
          },
        ]}
      />
      {vehicle?.id && (
        <section className="space-y-2">
          <h3 className="text-sm font-semibold">Vehicle</h3>
          <MaybeLink
            href={vehiclePath(summaryKind(vehicle), vehicle.id)}
            className="block rounded-lg border p-3"
          >
            <VehicleSummaryCell vehicle={vehicle} />
          </MaybeLink>
          {others.length > 0 && (
            <>
              <h4 className="text-muted-foreground pt-2 text-sm">
                Also booked on that day
              </h4>
              {others.map((other) => (
                <EventCard key={other.id} event={other} onOpen={onOpen} />
              ))}
            </>
          )}
        </section>
      )}
      {files.length > 0 && (
        <section className="space-y-2">
          <h3 className="text-sm font-semibold">Attachments</h3>
          <div className="overflow-hidden rounded-lg border">
            <FileList files={files} />
          </div>
        </section>
      )}

      {dialog === "edit" && <EventFormDialog event={event} onClose={close} />}
      <ConfirmationDialog
        open={dialog === "delete"}
        onClose={close}
        title="Delete this appointment?"
        description="It disappears from the calendar of everyone. This cannot be undone."
        confirmText="Delete appointment"
        isLoading={remove.isPending}
        onConfirm={async () => {
          try {
            await remove.mutateAsync();
            onClose();
          } catch {
            close(); // the reason is in the toast
          }
        }}
      />
    </SidePanel>
  );
}
