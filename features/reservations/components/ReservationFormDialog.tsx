"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import {
  FieldInputs,
  FileUpload,
  FormDialog,
  type UploadedFile,
} from "@/components/common";
import type { ClientOption, VehicleOption } from "@/components/pickers";
import { FormField, FormItem } from "@/components/ui/form";
import {
  checkParties,
  PartyFields,
  type Parties,
} from "@/features/clients/components/PartyFields";
import type { Lead } from "@/features/leads/types";
import { VehicleSummaryCell } from "@/features/vehicles/components/VehicleCell";
import { summaryName, toFiles, vehicleIdOf } from "@/features/vehicles/utils";
import {
  checkFields,
  dayOf,
  endOfDay,
  problemsResolver,
  toRequest,
  toTexts,
  type FieldTexts,
} from "@/lib/fields";
import { applyServerErrors } from "@/lib/forms";
import { formatMoney } from "@/lib/format";
import {
  useConvertLead,
  useCreateReservation,
  useUpdateReservation,
  type Reservation,
} from "../api";
import { defaultExpiry, RESERVATION_FIELDS } from "../utils";

interface FormValues extends Parties {
  values: FieldTexts;
  files: UploadedFile[];
}

interface ReservationDialogProps {
  mode: keyof typeof RESERVATION_FIELDS;
  title: string;
  description: string;
  reservation?: Reservation;
  client?: ClientOption;
  vehicle?: VehicleOption;
  /** The vehicle, where it cannot be chosen */
  summary?: Lead["vehicle"];
  save: (body: Record<string, unknown>) => Promise<unknown>;
  onClose: () => void;
}

function ReservationDialog({
  mode,
  title,
  description,
  reservation,
  client,
  vehicle,
  summary,
  save,
  onClose,
}: ReservationDialogProps) {
  const fields = RESERVATION_FIELDS[mode];
  const [isUploading, setUploading] = useState(false);
  const [initial] = useState<FormValues>(() => ({
    client: client ?? null,
    vehicle: vehicle ?? null,
    values: toTexts(
      fields,
      reservation
        ? { ...reservation, expiryDate: dayOf(reservation.expiryDate) }
        : { expiryDate: defaultExpiry(), depositPaid: false }
    ),
    files: toFiles(
      reservation?.reservationDocumentIds,
      reservation?.reservationDocumentUrls
    ),
  }));
  const saved = reservation && initial.values;

  const form = useForm<FormValues>({
    defaultValues: initial,
    resolver: problemsResolver((input) => ({
      ...(input.values.depositPaid === "true" &&
        !Number(input.values.depositAmount) && {
          "values.depositAmount": "Enter the amount that was paid",
        }),
      ...checkFields(fields, input.values, saved),
      ...(mode === "create" && checkParties(input)),
    })),
  });

  const submit = async (input: FormValues) => {
    const body = toRequest(fields, input.values, saved);
    if (body.expiryDate) body.expiryDate = endOfDay(input.values.expiryDate);
    const files = input.files.map((file) => file.fileId);
    if (files.join() !== initial.files.map((file) => file.fileId).join()) {
      body.reservationDocumentIds = files;
    }
    if (mode === "create" && input.vehicle) {
      Object.assign(body, vehicleIdOf(input.vehicle));
      body.clientId = input.client?.id;
    }
    try {
      if (Object.keys(body).length > 0) await save(body);
      onClose();
    } catch (error) {
      applyServerErrors(form, error, {
        INVALID_EXPIRY_DATE: "values.expiryDate",
        INVALID_DEPOSIT_AMOUNT: "values.depositAmount",
        ...(mode === "create" && {
          CAR_NOT_AVAILABLE: "vehicle",
          MOTORCYCLE_NOT_AVAILABLE: "vehicle",
          RESERVATION_EXISTS: "vehicle",
        }),
      });
    }
  };

  return (
    <FormDialog
      form={form}
      onSubmit={submit}
      onClose={onClose}
      isUploading={isUploading}
      title={title}
      description={description}
      submitLabel={mode === "edit" ? "Save" : "Reserve"}
    >
      {mode === "create" && <PartyFields only="available" />}
      {summary && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border p-3">
          <VehicleSummaryCell vehicle={summary} />
          <span className="font-medium tabular-nums">
            {formatMoney(summary.sellingPrice)}
          </span>
        </div>
      )}
      <FieldInputs fields={fields} />
      {/* A lead is converted without files; they can be added afterwards */}
      {mode !== "convert" && (
        <FormField
          control={form.control}
          name="files"
          render={({ field }) => (
            <FormItem>
              <p className="text-sm font-medium">Documents</p>
              <FileUpload
                label="Add documents"
                kind="documents"
                multiple
                value={field.value}
                onChange={field.onChange}
                onUploadingChange={setUploading}
              />
            </FormItem>
          )}
        />
      )}
    </FormDialog>
  );
}

function useSaveAndOpen(
  create: (body: Record<string, unknown>) => Promise<Reservation>
) {
  const router = useRouter();
  return async (body: Record<string, unknown>) => {
    const { id } = await create(body);
    router.push(`/reservations/${id}`);
  };
}

/** Reserves a vehicle and opens the reservation. */
export function ReservationFormDialog(
  props: Pick<ReservationDialogProps, "client" | "vehicle" | "onClose">
) {
  const { mutateAsync } = useCreateReservation();
  return (
    <ReservationDialog
      {...props}
      mode="create"
      title="New reservation"
      description="Holds an available vehicle for a client"
      save={useSaveAndOpen(mutateAsync)}
    />
  );
}

export function ConvertLeadDialog({
  lead,
  onClose,
}: {
  lead: Lead;
  onClose: () => void;
}) {
  const { mutateAsync } = useConvertLead(lead.id);
  return (
    <ReservationDialog
      mode="convert"
      title="Convert to reservation"
      description={`Holds the vehicle for ${lead.clientName}`}
      summary={lead.vehicle}
      save={useSaveAndOpen(mutateAsync)}
      onClose={onClose}
    />
  );
}

/** Client and vehicle of a reservation are fixed; the rest can change. */
export function EditReservationDialog({
  reservation,
  onClose,
}: {
  reservation: Reservation;
  onClose: () => void;
}) {
  const { mutateAsync } = useUpdateReservation(reservation);
  return (
    <ReservationDialog
      mode="edit"
      title="Edit reservation"
      description={`${summaryName(reservation.vehicle)} for ${reservation.clientName}`}
      reservation={reservation}
      save={mutateAsync}
      onClose={onClose}
    />
  );
}
