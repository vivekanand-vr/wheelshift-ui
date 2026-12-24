"use client";

import { api, unwrap } from "@/lib/api";
import { formatNumber } from "@/lib/format";
import type { ApiResponse, DtoWith, Page } from "@/types";
import { EntityPicker, PickerRow, type PickerProps } from "./EntityPicker";

export type LocationOption = Pick<
  DtoWith<"StorageLocationResponse", "id" | "name">,
  "id" | "name" | "address" | "availableCapacity"
>;

const MAX_LOCATIONS = 100;

interface LocationPickerProps extends PickerProps<LocationOption> {
  /** Full locations can be chosen too, for example in a filter */
  allowFull?: boolean;
}

export function LocationPicker({
  allowFull = false,
  ...props
}: LocationPickerProps) {
  return (
    <EntityPicker
      placeholder="Select location"
      searchPlaceholder="Search locations"
      {...props}
      queryKey={["locations"]}
      search={async (q) => {
        // The API has no search for locations, but there are only a few
        const { content } = unwrap(
          await api.get<ApiResponse<Page<LocationOption>>>(
            "/storage-locations",
            { params: { size: MAX_LOCATIONS, sort: "name,asc" } }
          )
        );
        const text = q.toLowerCase();
        return content.filter((location) =>
          `${location.name} ${location.address}`.toLowerCase().includes(text)
        );
      }}
      getKey={(location) => location.id}
      getLabel={(location) => location.name}
      isItemDisabled={(location) =>
        !allowFull && location.availableCapacity === 0
      }
      renderItem={(location) => (
        <PickerRow
          title={location.name}
          detail={location.address}
          aside={
            location.availableCapacity === 0
              ? "Full"
              : `${formatNumber(location.availableCapacity)} free`
          }
        />
      )}
    />
  );
}
