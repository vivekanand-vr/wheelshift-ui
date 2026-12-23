"use client";

import { api, unwrap } from "@/lib/api";
import type { ApiResponse, DtoWith, Page } from "@/types";
import { EntityPicker, PickerRow, type PickerProps } from "./EntityPicker";

export type ClientOption = DtoWith<"ClientLookupResponse", "id" | "name">;

/** Active clients: inactive ones cannot get new leads or reservations. */
export function ClientPicker(props: PickerProps<ClientOption>) {
  return (
    <EntityPicker
      placeholder="Select client"
      searchPlaceholder="Search by name, email or phone"
      {...props}
      queryKey={["clients"]}
      search={async (q) =>
        unwrap(
          await api.get<ApiResponse<Page<ClientOption>>>("/clients/lookup", {
            params: { q: q || undefined, status: "ACTIVE" },
          })
        ).content
      }
      getKey={(client) => client.id}
      getLabel={(client) => client.name}
      renderItem={(client) => (
        <PickerRow
          title={client.name}
          detail={client.email}
          aside={client.phone}
        />
      )}
    />
  );
}
