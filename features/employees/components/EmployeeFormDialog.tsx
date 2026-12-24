"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import {
  FieldInputs,
  FileUpload,
  FormDialog,
  type UploadedFile,
} from "@/components/common";
import { FormField, FormItem } from "@/components/ui/form";
import {
  checkNewPassword,
  NewPasswordFields,
  type NewPassword,
} from "@/features/auth";
import {
  checkFields,
  problemsResolver,
  toRequest,
  toTexts,
  type FieldDef,
  type FieldTexts,
} from "@/lib/fields";
import { applyServerErrors } from "@/lib/forms";
import { useSaveEmployee, type Employee } from "../api";

const FIELDS: FieldDef[] = [
  { name: "name", label: "Name", type: "text", required: true, maxLength: 128 },
  {
    name: "email",
    label: "Email",
    type: "email",
    required: true,
    maxLength: 128,
  },
  { name: "phone", label: "Phone", type: "text", maxLength: 32 },
  { name: "position", label: "Position", type: "text", maxLength: 64 },
  { name: "department", label: "Department", type: "text", maxLength: 64 },
  { name: "joinDate", label: "Joined on", type: "date" },
];

const INVITE: FieldDef = {
  name: "invite",
  label: "First sign-in",
  type: "boolean",
  buttons: true,
  required: true,
  answers: ["Send an invitation", "Set a password"],
};

interface FormValues extends NewPassword {
  values: FieldTexts;
  photo: UploadedFile[];
}

interface EmployeeFormDialogProps {
  /** The employee to edit; without it the dialog adds one */
  employee?: Employee;
  onSaved?: (employee: Employee) => void;
  onClose: () => void;
}

const isInvited = ({ invite }: FieldTexts) => invite !== "false";

export function EmployeeFormDialog({
  employee,
  onSaved,
  onClose,
}: EmployeeFormDialogProps) {
  const { mutateAsync } = useSaveEmployee(employee?.id);
  const [isUploading, setUploading] = useState(false);
  const fields = employee ? FIELDS : [...FIELDS, INVITE];
  const [initial] = useState<FormValues>(() => ({
    values: toTexts(fields, employee ?? { invite: true }),
    photo: employee?.profileImageId
      ? [{ fileId: employee.profileImageId, url: employee.profileImageUrl }]
      : [],
    newPassword: "",
    confirmation: "",
  }));

  const form = useForm<FormValues>({
    defaultValues: initial,
    resolver: problemsResolver((input) => ({
      ...checkFields(fields, input.values, employee && initial.values),
      ...(!employee &&
        !isInvited(input.values) &&
        Object.fromEntries(
          Object.entries(checkNewPassword(input)).map(([name, error]) => [
            name,
            error.message ?? "",
          ])
        )),
    })),
  });
  const values = useWatch({ control: form.control, name: "values" });

  const submit = async (input: FormValues) => {
    // The API checks the whole record, also on update
    const body = toRequest(FIELDS, input.values, employee && initial.values, {
      all: true,
    });
    const photo = input.photo[0]?.fileId ?? "";
    if (photo !== (employee?.profileImageId ?? "")) body.profileImageId = photo;
    if (!employee && !isInvited(input.values))
      body.password = input.newPassword;
    try {
      const saved = await mutateAsync(body);
      onClose();
      onSaved?.(saved);
    } catch (error) {
      applyServerErrors(form, error, { DUPLICATE_RESOURCE: "values.email" });
    }
  };

  return (
    <FormDialog
      form={form}
      onSubmit={submit}
      onClose={onClose}
      isUploading={isUploading}
      title={employee ? "Edit employee" : "Add employee"}
      description={
        employee
          ? "Contact details and position"
          : "After this, give them a role so that they can work"
      }
    >
      <FieldInputs fields={FIELDS} />
      <FormField
        control={form.control}
        name="photo"
        render={({ field }) => (
          <FormItem>
            <FileUpload
              label={field.value.length > 0 ? "Change photo" : "Add photo"}
              kind="images"
              value={field.value}
              onChange={field.onChange}
              onUploadingChange={setUploading}
            />
          </FormItem>
        )}
      />
      {!employee && (
        <>
          <FieldInputs fields={[INVITE]} className="sm:grid-cols-1" />
          {isInvited(values) ? (
            <p className="text-muted-foreground text-sm">
              They get an email with a link to choose their own password.
            </p>
          ) : (
            <div className="grid items-start gap-4 sm:grid-cols-2">
              <NewPasswordFields />
            </div>
          )}
        </>
      )}
    </FormDialog>
  );
}
