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
      <DialogContent className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl">
        <DialogHeader className="border-b px-6 py-4 pr-14 text-left">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            noValidate
            className="flex min-h-0 flex-1 flex-col"
            onSubmit={(event) => {
              // The dialog may be opened from within another form
              event.stopPropagation();
              void form.handleSubmit(onSubmit)(event);
            }}
          >
            {/* Long forms scroll here, so the buttons stay in view */}
            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-5">
              <FormServerError />
              {children}
            </div>
            <DialogFooter className="bg-muted/50 border-t px-6 py-4">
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
