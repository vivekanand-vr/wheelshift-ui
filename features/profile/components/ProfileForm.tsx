"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  FieldInputs,
  FileUpload,
  FormServerError,
  PanelFacts,
  SideCard,
  type UploadedFile,
} from "@/components/common";
import { Button } from "@/components/ui/button";
import { Form, FormField, FormItem } from "@/components/ui/form";
import { useUnsavedWarning } from "@/hooks/useUnsavedWarning";
import {
  checkFields,
  problemsResolver,
  toTexts,
  type FieldDef,
  type FieldTexts,
} from "@/lib/fields";
import { applyServerErrors } from "@/lib/forms";
import { EMPTY, enumLabel } from "@/lib/format";
import type { Employee } from "@/types";
import { useSaveProfile } from "../api";

const FIELDS: FieldDef[] = [
  { name: "name", label: "Name", type: "text", required: true, maxLength: 128 },
  { name: "phone", label: "Phone", type: "text", maxLength: 32 },
];

interface FormValues {
  values: FieldTexts;
  photo: UploadedFile[];
}

const toValues = (employee: Employee): FormValues => ({
  values: toTexts(FIELDS, employee),
  photo: employee.profileImageId
    ? [{ fileId: employee.profileImageId, url: employee.profileImageUrl }]
    : [],
});

export function ProfileForm({ employee }: { employee: Employee }) {
  const { mutateAsync } = useSaveProfile();
  const [isUploading, setUploading] = useState(false);
  const form = useForm<FormValues>({
    values: toValues(employee),
    // Data that reloads must not undo what is being typed
    resetOptions: { keepDirtyValues: true },
    resolver: problemsResolver(({ values }) => checkFields(FIELDS, values)),
  });
  const { isDirty, isSubmitting } = form.formState;
  useUnsavedWarning(isDirty);

  const submit = async ({ values, photo }: FormValues) => {
    try {
      await mutateAsync({
        name: values.name.trim(),
        phone: values.phone.trim() || null,
        profileImageId: photo[0]?.fileId ?? null,
      });
      form.reset({ values, photo });
    } catch (error) {
      applyServerErrors(form, error);
    }
  };

  return (
    <SideCard title="About you">
      <Form {...form}>
        <form
          noValidate
          onSubmit={form.handleSubmit(submit)}
          className="space-y-5"
        >
          <FormServerError />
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
          <FieldInputs fields={FIELDS} />
          <PanelFacts
            items={[
              { label: "Email", value: employee.email },
              { label: "Position", value: employee.position || EMPTY },
              {
                label: "Roles",
                value: employee.roles?.map(enumLabel).join(", ") || EMPTY,
              },
            ]}
          />
          <p className="text-muted-foreground text-sm">
            An administrator can change email, position and roles.
          </p>
          <Button
            type="submit"
            disabled={!isDirty || isSubmitting || isUploading}
          >
            {isUploading ? "Uploading…" : isSubmitting ? "Saving…" : "Save"}
          </Button>
        </form>
      </Form>
    </SideCard>
  );
}
