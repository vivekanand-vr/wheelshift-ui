"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import {
  Facts,
  FieldInputs,
  FileUpload,
  FormDialog,
  type UploadedFile,
  Warning,
} from "@/components/common";
import { EmployeePicker, type EmployeeOption } from "@/components/pickers";
import {
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useAuth } from "@/features/auth";
import {
  checkParties,
  PartyFields,
  type Parties,
} from "@/features/clients/components/PartyFields";
import type { Reservation } from "@/features/reservations/api";
import { useVehicle } from "@/features/vehicles/api";
import type { Motorcycle } from "@/features/vehicles/types";
import {
  kindOf,
  summaryName,
  summaryOption,
  toFiles,
  vehicleIdOf,
} from "@/features/vehicles/utils";
import {
  checkFields,
  dayOf,
  formatField,
  momentOn,
  problemsResolver,
  toRequest,
  today,
  toTexts,
  type FieldTexts,
} from "@/lib/fields";
import { applyServerErrors } from "@/lib/forms";
import { useCreateSale, useUpdateSale, type Sale } from "../api";
import { DEFAULT_COMMISSION_RATE, saleFields } from "../utils";
import { SaleSummary } from "./SaleSummary";

interface FormValues extends Parties {
  seller: EmployeeOption | null;
  values: FieldTexts;
  files: UploadedFile[];
}

/** "Price" while it is still being typed */
const toNumber = (text?: string) =>
  text && !Number.isNaN(Number(text)) ? Number(text) : undefined;

interface SaleDialogProps {
  /** The reservation to complete */
  reservation?: Reservation;
  /** The sale to edit */
  sale?: Sale;
  save: (body: Record<string, unknown>) => Promise<unknown>;
  onClose: () => void;
}

function SaleDialog({ reservation, sale, save, onClose }: SaleDialogProps) {
  const { user } = useAuth();
  const isNew = !reservation && !sale;
  const [isUploading, setUploading] = useState(false);
  const [isReviewing, setReviewing] = useState(false);
  const [fields] = useState(() => saleFields(!reservation));
  const [initial] = useState<FormValues>(() => {
    const vehicle = summaryOption((reservation ?? sale)?.vehicle) ?? null;
    return {
      client: null,
      vehicle,
      seller: user ? { id: user.employeeId, name: user.name } : null,
      values: toTexts(
        fields,
        sale
          ? { ...sale, saleDate: dayOf(sale.saleDate) }
          : {
              saleDate: today(),
              salePrice: vehicle?.sellingPrice,
              commissionRate: DEFAULT_COMMISSION_RATE,
            }
      ),
      files: toFiles(sale?.saleDocumentIds, sale?.saleDocumentUrls),
    };
  });
  const saved = sale && initial.values;

  const form = useForm<FormValues>({
    defaultValues: initial,
    resolver: problemsResolver((input) => ({
      ...checkFields(fields, input.values, saved),
      ...(isNew && checkParties(input)),
      ...(!sale && !input.seller && { seller: "Select a seller" }),
    })),
  });
  const { control } = form;
  const input = useWatch({ control }) as FormValues;
  const { vehicle, client, seller, values } = input;

  // The lists leave out the minimum price of a motorcycle
  const { data: details } = useVehicle(
    vehicle ? kindOf(vehicle) : "car",
    vehicle?.id ?? 0,
    !!vehicle
  );
  const terms = {
    price: toNumber(values.salePrice),
    rate: toNumber(values.commissionRate),
    listed: vehicle?.sellingPrice,
    minimum: (details?.data as Motorcycle | undefined)?.minimumPrice,
  };

  const submit = async (input: FormValues) => {
    if (isNew && !isReviewing) {
      setReviewing(true);
      return;
    }
    const body = toRequest(fields, input.values, saved);
    if (body.saleDate) body.saleDate = momentOn(input.values.saleDate);
    const files = input.files.map((file) => file.fileId);
    if (files.join() !== initial.files.map((file) => file.fileId).join()) {
      body.saleDocumentIds = files;
    }
    if (!sale) body.employeeId = input.seller?.id;
    if (isNew && input.vehicle) {
      Object.assign(body, vehicleIdOf(input.vehicle));
      body.clientId = input.client?.id;
    }
    try {
      if (Object.keys(body).length > 0) await save(body);
      onClose();
    } catch (error) {
      setReviewing(false);
      applyServerErrors(form, error, {
        INVALID_SALE_DATE: "values.saleDate",
        INVALID_SALE_PRICE: "values.salePrice",
        EMPLOYEE_NOT_ACTIVE: "seller",
        ...(isNew && {
          CAR_ALREADY_SOLD: "vehicle",
          MOTORCYCLE_ALREADY_SOLD: "vehicle",
        }),
      });
    }
  };

  const subject = reservation ?? sale;
  const warning = isNew && details?.status === "RESERVED" && (
    <Warning>
      This vehicle is reserved. The sale also completes that reservation, even
      if it is for another client.
    </Warning>
  );

  return (
    <FormDialog
      form={form}
      onSubmit={submit}
      onClose={onClose}
      isUploading={isUploading}
      onBack={isReviewing ? () => setReviewing(false) : undefined}
      title={
        isReviewing
          ? "Check the sale"
          : sale
            ? "Edit sale"
            : reservation
              ? "Complete sale"
              : "New sale"
      }
      description={
        isReviewing
          ? "Only a super admin can delete it afterwards"
          : subject
            ? `${summaryName(subject.vehicle)} to ${subject.clientName}`
            : "A sale without a reservation"
      }
      submitLabel={
        sale ? "Save" : isNew && !isReviewing ? "Review" : "Record sale"
      }
    >
      {isReviewing ? (
        <>
          <Facts
            items={[
              { label: "Vehicle", value: vehicle?.name },
              { label: "Client", value: client?.name },
              { label: "Seller", value: seller?.name },
              ...fields.map((field) => ({
                label: field.label,
                value: formatField(field, values[field.name]),
              })),
            ]}
          />
          <SaleSummary {...terms} />
          {warning}
        </>
      ) : (
        <>
          {isNew && (
            <PartyFields
              only="unsold"
              onVehicleChange={(next) => {
                // Offer the listed price, unless another one was typed
                const listed = vehicle?.sellingPrice;
                if (!values.salePrice || terms.price === listed) {
                  form.setValue(
                    "values.salePrice",
                    String(next?.sellingPrice ?? ""),
                    { shouldDirty: true }
                  );
                }
              }}
            />
          )}
          {warning}
          {!sale && (
            <FormField
              control={control}
              name="seller"
              render={({ field, fieldState }) => (
                <FormItem className="min-w-0">
                  <FormLabel htmlFor="sale-seller">
                    <span>
                      Seller
                      <span aria-hidden className="text-destructive">
                        *
                      </span>
                    </span>
                  </FormLabel>
                  <EmployeePicker
                    id="sale-seller"
                    value={field.value}
                    onChange={field.onChange}
                    clearable={false}
                    aria-invalid={!!fieldState.error}
                  />
                  <FormMessage />
                </FormItem>
              )}
            />
          )}
          <FieldInputs fields={fields} />
          <SaleSummary {...terms} />
          {/* A reservation is completed without files; add them afterwards */}
          {!reservation && (
            <FormField
              control={control}
              name="files"
              render={({ field }) => (
                <FormItem>
                  <p className="text-sm font-medium">Invoice and agreement</p>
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
        </>
      )}
    </FormDialog>
  );
}

/** Records a sale, or completes a reservation, and opens the sale. */
export function SaleFormDialog({
  reservation,
  onClose,
}: {
  reservation?: Reservation;
  onClose: () => void;
}) {
  const router = useRouter();
  const { mutateAsync } = useCreateSale(reservation?.id);
  return (
    <SaleDialog
      reservation={reservation}
      onClose={onClose}
      save={async (body) => {
        const { id } = await mutateAsync(body);
        router.push(`/sales/${id}`);
      }}
    />
  );
}

/** Vehicle, client and seller of a sale are fixed; the rest can change. */
export function EditSaleDialog({
  sale,
  onClose,
}: {
  sale: Sale;
  onClose: () => void;
}) {
  const { mutateAsync } = useUpdateSale(sale);
  return <SaleDialog sale={sale} save={mutateAsync} onClose={onClose} />;
}
