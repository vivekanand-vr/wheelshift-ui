"use client";

import { useState } from "react";
import { useFormContext } from "react-hook-form";
import {
  ClientPicker,
  VehiclePicker,
  type ClientOption,
  type VehicleOption,
} from "@/components/pickers";
import {
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useCan } from "@/lib/rbac";
import { ClientFormDialog } from "./ClientFormDialog";

/** The part of a form that says who wants which vehicle */
export interface Parties {
  client: ClientOption | null;
  vehicle: VehicleOption | null;
}

export const checkParties = ({ client, vehicle }: Parties) => ({
  ...(!client && { client: "Select a client" }),
  ...(!vehicle && { vehicle: "Select a vehicle" }),
});

interface PartyFieldsProps {
  /** Reservations need an available vehicle; a sale any that is not sold */
  only: "available" | "unsold";
  onVehicleChange?: (vehicle: VehicleOption | null) => void;
}

/** Client, who can be created on the spot, and vehicle */
export function PartyFields({ only, onVehicleChange }: PartyFieldsProps) {
  const can = useCan();
  const { control, setValue } = useFormContext<Parties>();
  const [isAddingClient, setAddingClient] = useState(false);

  return (
    <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
      <FormField
        control={control}
        name="client"
        render={({ field, fieldState }) => (
          <FormItem className="min-w-0">
            <FormLabel htmlFor="party-client">
              <span>
                Client
                <span aria-hidden className="text-destructive">
                  *
                </span>
              </span>
            </FormLabel>
            <ClientPicker
              id="party-client"
              value={field.value}
              onChange={field.onChange}
              aria-invalid={!!fieldState.error}
              onCreate={
                can("clients:write") ? () => setAddingClient(true) : undefined
              }
            />
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={control}
        name="vehicle"
        render={({ field, fieldState }) => (
          <FormItem className="min-w-0">
            <FormLabel htmlFor="party-vehicle">
              <span>
                Vehicle
                <span aria-hidden className="text-destructive">
                  *
                </span>
              </span>
            </FormLabel>
            <VehiclePicker
              id="party-vehicle"
              only={only}
              value={field.value}
              onChange={(vehicle) => {
                field.onChange(vehicle);
                onVehicleChange?.(vehicle);
              }}
              aria-invalid={!!fieldState.error}
            />
            <FormMessage />
          </FormItem>
        )}
      />
      {isAddingClient && (
        <ClientFormDialog
          onClose={() => setAddingClient(false)}
          onSaved={(client) =>
            setValue("client", client, {
              shouldDirty: true,
              shouldValidate: true,
            })
          }
        />
      )}
    </div>
  );
}
