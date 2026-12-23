"use client";

import { useState } from "react";
import { useForm, useWatch, type Path } from "react-hook-form";
import {
  checkFields,
  problemsResolver,
  toRequest,
  toTexts,
  type FieldDef,
  type FieldTexts,
} from "@/lib/fields";
import { applyServerErrors } from "@/lib/forms";
import { FieldInputs } from "./FieldInputs";
import { FileUpload, type UploadedFile } from "./FileUpload";
import { FormDialog } from "./FormDialog";

interface DialogValues {
  values: FieldTexts;
  image: UploadedFile[];
  documents: UploadedFile[];
}

interface RecordFormDialogProps {
  onClose: () => void;
  title: string;
  description: string;
  fields: readonly FieldDef[];
  /** The record to edit; without it the dialog creates one */
  record?: object;
  /** Starting values of a new record */
  defaults?: object;
  /** Names of the photo fields in the request and the response */
  image?: { idField: string; urlField: string };
  /** Several files; the fields hold lists */
  documents?: { idField: string; urlField: string; title: string };
  save: (body: Record<string, unknown>) => Promise<unknown>;
  fieldByCode?: Partial<Record<string, Path<DialogValues>>>;
}

/**
 * Creates or edits a record with a few fields. Mount it only while it is open,
 * so that it starts from the current record each time.
 */
export function RecordFormDialog({
  onClose,
  title,
  description,
  fields,
  record,
  defaults,
  image,
  documents,
  save,
  fieldByCode,
}: RecordFormDialogProps) {
  const initial = record ? toTexts(fields, record) : undefined;
  const [isUploading, setUploading] = useState(false);
  const data = (record ?? {}) as Record<string, string | undefined>;
  const lists = (record ?? {}) as Record<string, string[] | undefined>;
  const imageId = image && data[image.idField];

  const form = useForm<DialogValues>({
    defaultValues: {
      values: initial ?? toTexts(fields, defaults),
      image: imageId ? [{ fileId: imageId, url: data[image.urlField] }] : [],
      documents: documents
        ? (lists[documents.idField] ?? []).map((fileId, index) => ({
            fileId,
            url: lists[documents.urlField]?.[index],
          }))
        : [],
    },
    resolver: problemsResolver(({ values }) =>
      checkFields(fields, values, initial)
    ),
  });
  const photo = useWatch({ control: form.control, name: "image" });
  const files = useWatch({ control: form.control, name: "documents" });

  const submit = async ({ values, ...uploads }: DialogValues) => {
    // These endpoints check the whole record, also on update
    const body = toRequest(fields, values, initial, { all: true });
    const nextImage = uploads.image[0]?.fileId ?? "";
    if (image && nextImage !== (imageId ?? "")) body[image.idField] = nextImage;
    if (documents) {
      const ids = uploads.documents.map((file) => file.fileId);
      const before = lists[documents.idField] ?? [];
      if (ids.join() !== before.join()) body[documents.idField] = ids;
    }
    try {
      await save(body);
      onClose();
    } catch (error) {
      applyServerErrors(form, error, fieldByCode);
    }
  };

  return (
    <FormDialog
      form={form}
      onSubmit={submit}
      onClose={onClose}
      title={title}
      description={description}
      isUploading={isUploading}
    >
      <FieldInputs fields={fields} />
      {image && (
        <FileUpload
          label="Choose photo"
          kind="images"
          value={photo}
          onUploadingChange={setUploading}
          onChange={(files) =>
            form.setValue("image", files, { shouldDirty: true })
          }
        />
      )}
      {documents && (
        <div className="space-y-2">
          <p className="text-sm font-medium">{documents.title}</p>
          <FileUpload
            label="Add documents"
            kind="documents"
            multiple
            value={files}
            onUploadingChange={setUploading}
            onChange={(next) =>
              form.setValue("documents", next, { shouldDirty: true })
            }
          />
        </div>
      )}
    </FormDialog>
  );
}
