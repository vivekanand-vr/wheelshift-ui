"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import {
  FieldInputs,
  FileUpload,
  FormServerError,
  type UploadedFile,
} from "@/components/common";
import {
  ClientPicker,
  EmployeePicker,
  VehiclePicker,
  type ClientOption,
  type EmployeeOption,
  type VehicleOption,
} from "@/components/pickers";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useAuth } from "@/features/auth";
import { ClientFormDialog } from "@/features/clients/components/ClientFormDialog";
import { summaryName } from "@/features/vehicles/utils";
import { UNSAVED_MESSAGE } from "@/hooks/useUnsavedWarning";
import {
  checkFields,
  problemsResolver,
  toRequest,
  toTexts,
  type FieldTexts,
} from "@/lib/fields";
import { applyServerErrors } from "@/lib/forms";
import { useCan } from "@/lib/rbac";
import { useCreateLead, useUpdateLead } from "../api";
import type { Lead } from "../types";
import { followUpShortcuts, leadFields } from "../utils";

interface LeadFormValues {
  client: ClientOption | null;
  vehicle: VehicleOption | null;
  assignee: EmployeeOption | null;
  values: FieldTexts;
  files: UploadedFile[];
}

interface LeadDialogProps {
  lead?: Lead;
  /** Chosen already, when the lead starts at a client or a vehicle */
  client?: ClientOption;
  vehicle?: VehicleOption;
  save: (body: Record<string, unknown>) => Promise<unknown>;
  onClose: () => void;
}

function LeadDialog({ lead, client, vehicle, save, onClose }: LeadDialogProps) {
  const can = useCan();
  const { user } = useAuth();
  const [isUploading, setUploading] = useState(false);
  const [isAddingClient, setAddingClient] = useState(false);
  const [fields] = useState(() => leadFields(lead));
  const [initial] = useState<LeadFormValues>(() => ({
    client: client ?? null,
    vehicle: vehicle ?? null,
    // Whoever sells takes the lead, unless someone else is chosen
    assignee: user?.roles.includes("SALES")
      ? { id: user.employeeId, name: user.name }
      : null,
    values: toTexts(fields, lead),
    files: (lead?.attachmentFileIds ?? []).map((fileId, index) => ({
      fileId,
      url: lead?.attachmentFileUrls?.[index],
    })),
  }));

  const form = useForm<LeadFormValues>({
    defaultValues: initial,
    resolver: problemsResolver(({ client, vehicle, values }) => ({
      ...checkFields(fields, values, lead && initial.values),
      ...(!lead && !client && { client: "Select a client" }),
      ...(!lead && !vehicle && { vehicle: "Select a vehicle" }),
    })),
  });
  const { isSubmitting, isDirty } = form.formState;

  const cancel = () => {
    if (isSubmitting) return;
    if (!isDirty || window.confirm(UNSAVED_MESSAGE)) onClose();
  };

  const submit = async (input: LeadFormValues) => {
    const body = toRequest(fields, input.values, lead && initial.values);
    const files = input.files.map((file) => file.fileId);
    if (files.join() !== initial.files.map((file) => file.fileId).join()) {
      body.attachmentFileIds = files;
    }
    if (!lead) {
      const isCar = input.vehicle?.type === "CAR";
      body.clientId = input.client?.id;
      body[isCar ? "carId" : "motorcycleId"] = input.vehicle?.id;
      if (input.assignee) body.assignedEmployeeId = input.assignee.id;
    }
    try {
      if (Object.keys(body).length > 0) await save(body);
      onClose();
    } catch (error) {
      applyServerErrors(form, error, { CLIENT_NOT_ACTIVE: "client" });
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && cancel()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{lead ? "Edit lead" : "New lead"}</DialogTitle>
          <DialogDescription>
            {lead
              ? `${lead.clientName} about ${summaryName(lead.vehicle)}`
              : "A client asks about one vehicle"}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            noValidate
            className="space-y-5"
            onSubmit={(event) => {
              event.stopPropagation();
              void form.handleSubmit(submit)(event);
            }}
          >
            <FormServerError />
            {!lead && (
              <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="client"
                  render={({ field, fieldState }) => (
                    <FormItem className="min-w-0">
                      <FormLabel htmlFor="lead-client">Client*</FormLabel>
                      <ClientPicker
                        id="lead-client"
                        value={field.value}
                        onChange={field.onChange}
                        aria-invalid={!!fieldState.error}
                        onCreate={
                          can("clients:write")
                            ? () => setAddingClient(true)
                            : undefined
                        }
                      />
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="vehicle"
                  render={({ field, fieldState }) => (
                    <FormItem className="min-w-0">
                      <FormLabel htmlFor="lead-vehicle">Vehicle*</FormLabel>
                      <VehiclePicker
                        id="lead-vehicle"
                        only="unsold"
                        value={field.value}
                        onChange={field.onChange}
                        aria-invalid={!!fieldState.error}
                      />
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}
            <FieldInputs
              fields={fields.slice(0, 2)}
              className="sm:grid-cols-1 sm:*:col-span-1"
            />
            <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <FieldInputs
                  fields={fields.slice(2)}
                  className="sm:grid-cols-1"
                />
                <div className="flex flex-wrap gap-2">
                  {followUpShortcuts().map(({ label, date }) => (
                    <Button
                      key={label}
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        form.setValue("values.followUpDate", date, {
                          shouldDirty: true,
                          shouldValidate: true,
                        })
                      }
                    >
                      {label}
                    </Button>
                  ))}
                </div>
              </div>
              {!lead && can("inquiries:assign") && (
                <FormField
                  control={form.control}
                  name="assignee"
                  render={({ field }) => (
                    <FormItem className="min-w-0">
                      <FormLabel htmlFor="lead-assignee">Assigned to</FormLabel>
                      <EmployeePicker
                        id="lead-assignee"
                        placeholder="Unassigned"
                        value={field.value}
                        onChange={field.onChange}
                      />
                    </FormItem>
                  )}
                />
              )}
            </div>
            <FormField
              control={form.control}
              name="files"
              render={({ field }) => (
                <FormItem>
                  <p className="text-sm font-medium">Attachments</p>
                  <FileUpload
                    label="Add files"
                    kind="documents"
                    multiple
                    value={field.value}
                    onChange={field.onChange}
                    onUploadingChange={setUploading}
                  />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={cancel}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting || isUploading}>
                {isUploading ? "Uploading…" : isSubmitting ? "Saving…" : "Save"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
        {isAddingClient && (
          <ClientFormDialog
            onClose={() => setAddingClient(false)}
            onSaved={(created) =>
              form.setValue("client", created, {
                shouldDirty: true,
                shouldValidate: true,
              })
            }
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

/** Adds a lead and opens it. */
export function LeadFormDialog(
  props: Pick<LeadDialogProps, "client" | "vehicle" | "onClose">
) {
  const router = useRouter();
  const { mutateAsync } = useCreateLead();
  return (
    <LeadDialog
      {...props}
      save={async (body) => {
        const { id } = await mutateAsync(body);
        router.push(`/leads/${id}`);
      }}
    />
  );
}

/** Client and vehicle of a lead are fixed; the rest can change. */
export function EditLeadDialog({
  lead,
  onClose,
}: {
  lead: Lead;
  onClose: () => void;
}) {
  const { mutateAsync } = useUpdateLead(lead);
  return <LeadDialog lead={lead} save={mutateAsync} onClose={onClose} />;
}
