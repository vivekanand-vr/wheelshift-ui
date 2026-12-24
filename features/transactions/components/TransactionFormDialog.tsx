"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  FieldInputs,
  FileUpload,
  FormDialog,
  type UploadedFile,
} from "@/components/common";
import { VehiclePicker, type VehicleOption } from "@/components/pickers";
import { FormField, FormItem, FormLabel } from "@/components/ui/form";
import { summaryOption, toFiles, vehicleIdOf } from "@/features/vehicles/utils";
import {
  checkFields,
  dayOf,
  momentOn,
  problemsResolver,
  toRequest,
  today,
  toTexts,
  type FieldTexts,
} from "@/lib/fields";
import { applyServerErrors } from "@/lib/forms";
import { useSaveTransaction, type Transaction } from "../api";
import { TRANSACTION_FIELDS as FIELDS } from "../utils";

interface FormValues {
  vehicle: VehicleOption | null;
  values: FieldTexts;
  files: UploadedFile[];
}

interface TransactionFormDialogProps {
  /** The transaction to edit; without it the dialog adds one */
  transaction?: Transaction;
  onClose: () => void;
}

export function TransactionFormDialog({
  transaction,
  onClose,
}: TransactionFormDialogProps) {
  const { mutateAsync } = useSaveTransaction(transaction?.id);
  const [isUploading, setUploading] = useState(false);
  const [initial] = useState<FormValues>(() => ({
    vehicle: summaryOption(transaction?.vehicle) ?? null,
    values: toTexts(
      FIELDS,
      transaction
        ? {
            ...transaction,
            transactionDate: dayOf(transaction.transactionDate),
          }
        : { transactionDate: today() }
    ),
    files: toFiles(
      transaction?.transactionFileIds,
      transaction?.transactionFileUrls
    ),
  }));
  const saved = transaction && initial.values;

  const form = useForm<FormValues>({
    defaultValues: initial,
    resolver: problemsResolver(({ values }) =>
      checkFields(FIELDS, values, saved)
    ),
  });

  const submit = async ({ values, vehicle, files }: FormValues) => {
    const changes = toRequest(FIELDS, values, saved);
    if (changes.transactionDate) {
      changes.transactionDate = momentOn(values.transactionDate);
    }
    if (vehicle && vehicle !== initial.vehicle) {
      Object.assign(changes, vehicleIdOf(vehicle));
    }
    const ids = files.map((file) => file.fileId);
    if (ids.join() !== initial.files.map((file) => file.fileId).join()) {
      changes.transactionFileIds = ids;
    }
    try {
      if (Object.keys(changes).length > 0) {
        await mutateAsync({
          // The API wants these with every update
          ...(transaction && {
            transactionType: transaction.transactionType,
            amount: transaction.amount,
            transactionDate: transaction.transactionDate,
          }),
          ...changes,
        });
      }
      onClose();
    } catch (error) {
      applyServerErrors(form, error, {
        INVALID_AMOUNT: "values.amount",
        INVALID_TRANSACTION_DATE: "values.transactionDate",
      });
    }
  };

  return (
    <FormDialog
      form={form}
      onSubmit={submit}
      onClose={onClose}
      isUploading={isUploading}
      title={transaction ? "Edit transaction" : "New transaction"}
      description="Sales add their own rows, so record everything else here"
    >
      <div className="flex flex-col gap-5">
        <FieldInputs fields={FIELDS.slice(0, 1)} className="sm:grid-cols-1" />
        <FormField
          control={form.control}
          name="vehicle"
          render={({ field }) => (
            <FormItem>
              <FormLabel htmlFor="transaction-vehicle">Vehicle</FormLabel>
              <VehiclePicker
                id="transaction-vehicle"
                placeholder="None"
                value={field.value}
                onChange={field.onChange}
                // The API can change the vehicle, not remove it
                clearable={!initial.vehicle}
              />
              <p className="text-muted-foreground text-xs">
                {initial.vehicle
                  ? "Can be changed but not removed."
                  : "Leave it empty for rent, salaries and other overheads."}
              </p>
            </FormItem>
          )}
        />
        <FieldInputs fields={FIELDS.slice(1)} />
        <FormField
          control={form.control}
          name="files"
          render={({ field }) => (
            // On a phone the receipt comes first: photograph it, then type
            <FormItem className="max-sm:order-first">
              <p className="text-sm font-medium">Receipts</p>
              <FileUpload
                label="Add receipt"
                kind="documents"
                multiple
                value={field.value}
                onChange={field.onChange}
                onUploadingChange={setUploading}
              />
            </FormItem>
          )}
        />
      </div>
    </FormDialog>
  );
}
