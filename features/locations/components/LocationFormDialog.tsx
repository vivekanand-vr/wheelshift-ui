"use client";

import { RecordFormDialog } from "@/components/common";
import { useSaveLocation, type Location } from "../api";
import { LOCATION_FIELDS } from "../fields";

interface LocationFormDialogProps {
  /** The location to edit; without it the dialog adds one */
  location?: Location;
  onClose: () => void;
}

export function LocationFormDialog({
  location,
  onClose,
}: LocationFormDialogProps) {
  const { mutateAsync } = useSaveLocation(location?.id);

  return (
    <RecordFormDialog
      onClose={onClose}
      title={location ? "Edit location" : "Add location"}
      description="Where vehicles are kept, and how many fit there"
      fields={LOCATION_FIELDS}
      record={location}
      image={{ idField: "locationImageId", urlField: "locationImageUrl" }}
      save={mutateAsync}
      fieldByCode={{
        DUPLICATE_RESOURCE: "values.name",
        CAPACITY_BELOW_CURRENT_COUNT: "values.totalCapacity",
      }}
    />
  );
}
