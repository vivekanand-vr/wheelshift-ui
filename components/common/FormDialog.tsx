"use client";

import type { ReactNode } from "react";
import type { FieldValues, UseFormReturn } from "react-hook-form";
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
import { UNSAVED_MESSAGE } from "@/hooks/useUnsavedWarning";
import { FormServerError } from "./FormServerError";

interface FormDialogProps<T extends FieldValues> {
  form: UseFormReturn<T>;
  onSubmit: (values: T) => Promise<void> | void;
  onClose: () => void;
  title: string;
  description: string;
  submitLabel?: string;
  /** Files are on their way, so the form must wait */
  isUploading?: boolean;
  /** Returns to the step before, instead of Cancel */
  onBack?: () => void;
  children: ReactNode;
}

/** A form in a dialog. It asks before it throws unsaved input away. */
export function FormDialog<T extends FieldValues>({
  form,
  onSubmit,
  onClose,
  title,
  description,
  submitLabel = "Save",
  isUploading,
  onBack,
  children,
}: FormDialogProps<T>) {
  const { isSubmitting, isDirty } = form.formState;

  const cancel = () => {
    if (isSubmitting) return;
    if (!isDirty || window.confirm(UNSAVED_MESSAGE)) onClose();
  };

  return (
    <Dialog open onOpenChange={(open) => !open && cancel()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            noValidate
            className="space-y-5"
            onSubmit={(event) => {
              // The dialog may be opened from within another form
              event.stopPropagation();
              void form.handleSubmit(onSubmit)(event);
            }}
          >
            <FormServerError />
            {children}
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={onBack ?? cancel}
                disabled={isSubmitting}
              >
                {onBack ? "Back" : "Cancel"}
              </Button>
              <Button type="submit" disabled={isSubmitting || isUploading}>
                {isUploading
                  ? "Uploading…"
                  : isSubmitting
                    ? "Saving…"
                    : submitLabel}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
