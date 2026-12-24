"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import {
  DateShortcuts,
  FieldInputs,
  FileUpload,
  FormDialog,
  type UploadedFile,
} from "@/components/common";
import {
  EmployeePicker,
  type ClientOption,
  type EmployeeOption,
  type VehicleOption,
} from "@/components/pickers";
import { FormField, FormItem, FormLabel } from "@/components/ui/form";
import { useAuth } from "@/features/auth";
import {
  checkParties,
  PartyFields,
  type Parties,
} from "@/features/clients/components/PartyFields";
import { summaryName, toFiles, vehicleIdOf } from "@/features/vehicles/utils";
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

interface LeadFormValues extends Parties {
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
  const [fields] = useState(() => leadFields(lead));
  const [initial] = useState<LeadFormValues>(() => ({
    client: client ?? null,
    vehicle: vehicle ?? null,
    // Whoever sells takes the lead, unless someone else is chosen
    assignee: user?.roles.includes("SALES")
      ? { id: user.employeeId, name: user.name }
      : null,
    values: toTexts(fields, lead),
    files: toFiles(lead?.attachmentFileIds, lead?.attachmentFileUrls),
  }));

  const form = useForm<LeadFormValues>({
    defaultValues: initial,
    resolver: problemsResolver((input) => ({
      ...checkFields(fields, input.values, lead && initial.values),
      ...(!lead && checkParties(input)),
    })),
  });

  const submit = async (input: LeadFormValues) => {
    const body = toRequest(fields, input.values, lead && initial.values);
    const files = input.files.map((file) => file.fileId);
    if (files.join() !== initial.files.map((file) => file.fileId).join()) {
      body.attachmentFileIds = files;
    }
    if (!lead && input.vehicle) {
      Object.assign(body, vehicleIdOf(input.vehicle));
      body.clientId = input.client?.id;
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
    <FormDialog
      form={form}
      onSubmit={submit}
      onClose={onClose}
      isUploading={isUploading}
      title={lead ? "Edit lead" : "New lead"}
      description={
        lead
          ? `${lead.clientName} about ${summaryName(lead.vehicle)}`
          : "A client asks about one vehicle"
      }
    >
      {!lead && <PartyFields only="unsold" />}
      <FieldInputs
        fields={fields.slice(0, 2)}
        className="sm:grid-cols-1 sm:*:col-span-1"
      />
      <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <FieldInputs fields={fields.slice(2)} className="sm:grid-cols-1" />
          <DateShortcuts
            shortcuts={followUpShortcuts()}
            onSelect={(date) =>
              form.setValue("values.followUpDate", date, {
                shouldDirty: true,
                shouldValidate: true,
              })
            }
          />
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
    </FormDialog>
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
