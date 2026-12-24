"use client";

import { UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api, unwrap } from "@/lib/api";
import type { ApiResponse, DtoWith, Page } from "@/types";
import { EntityPicker, PickerRow, type PickerProps } from "./EntityPicker";

export type ClientOption = DtoWith<"ClientLookupResponse", "id" | "name">;

interface ClientPickerProps extends PickerProps<ClientOption> {
  /** Also inactive ones, which cannot get new leads or reservations */
  anyStatus?: boolean;
  /** Offers "Create new client" below the list */
  onCreate?: () => void;
}

export function ClientPicker({
  anyStatus,
  onCreate,
  ...props
}: ClientPickerProps) {
  return (
    <EntityPicker
      placeholder="Select client"
      searchPlaceholder="Search by name, email or phone"
      {...props}
      queryKey={["clients", anyStatus]}
      search={async (q) =>
        unwrap(
          await api.get<ApiResponse<Page<ClientOption>>>("/clients/lookup", {
            params: {
              q: q || undefined,
              status: anyStatus ? undefined : "ACTIVE",
            },
          })
        ).content
      }
      getKey={(client) => client.id}
      getLabel={(client) => client.name}
      footer={
        onCreate &&
        ((close) => (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="w-full justify-start"
            onClick={() => {
              close();
              onCreate();
            }}
          >
            <UserPlus />
            Create new client
          </Button>
        ))
      }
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
