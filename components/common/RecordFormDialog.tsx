"use client";

import { useForm, useWatch, type Path } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Form } from "@/components/ui/form";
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
import { FormServerError } from "./FormServerError";

interface DialogValues {
  values: FieldTexts;
  image: UploadedFile[];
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
  save,
  fieldByCode,
}: RecordFormDialogProps) {
  const initial = record ? toTexts(fields, record) : undefined;
  const data = (record ?? {}) as Record<string, string | undefined>;
  const imageId = image && data[image.idField];

  const form = useForm<DialogValues>({
    defaultValues: {
      values: initial ?? toTexts(fields, defaults),
      image: imageId ? [{ fileId: imageId, url: data[image.urlField] }] : [],
    },
    resolver: problemsResolver(({ values }) =>
      checkFields(fields, values, initial)
    ),
  });
  const { isSubmitting } = form.formState;
  const photo = useWatch({ control: form.control, name: "image" });

  const submit = async ({ values, image: files }: DialogValues) => {
    // These endpoints check the whole record, also on update
    const body = toRequest(fields, values, initial, { all: true });
    const nextImage = files[0]?.fileId ?? "";
    if (image && nextImage !== (imageId ?? "")) body[image.idField] = nextImage;
    try {
      await save(body);
      onClose();
    } catch (error) {
      applyServerErrors(form, error, fieldByCode);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !isSubmitting && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            noValidate
            className="space-y-6"
            onSubmit={(event) => {
              // The dialog may be opened from within another form
              event.stopPropagation();
              void form.handleSubmit(submit)(event);
            }}
          >
            <FormServerError />
            <FieldInputs fields={fields} />
            {image && (
              <FileUpload
                label="Choose photo"
                kind="images"
                value={photo}
                onChange={(files) =>
                  form.setValue("image", files, { shouldDirty: true })
                }
              />
            )}
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Saving…" : "Save"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
