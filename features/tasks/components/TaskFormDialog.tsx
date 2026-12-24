"use client";

import { useState } from "react";
import { addDays } from "date-fns";
import { useForm } from "react-hook-form";
import {
  DateShortcuts,
  FieldInputs,
  FileUpload,
  FormDialog,
  type UploadedFile,
} from "@/components/common";
import { EmployeePicker, type EmployeeOption } from "@/components/pickers";
import {
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { toFiles } from "@/features/vehicles/utils";
import {
  checkFields,
  dayOf,
  endOfDay,
  problemsResolver,
  toRequest,
  toTexts,
  type FieldTexts,
} from "@/lib/fields";
import { applyServerErrors } from "@/lib/forms";
import { useCan } from "@/lib/rbac";
import { useSaveTask, type Task } from "../api";
import { TASK_FIELDS as FIELDS, toTags } from "../utils";

interface FormValues {
  values: FieldTexts;
  assignee: EmployeeOption | null;
  files: UploadedFile[];
}

interface TaskFormDialogProps {
  /** The task to edit; without it the dialog adds one */
  task?: Task;
  onClose: () => void;
}

export function TaskFormDialog({ task, onClose }: TaskFormDialogProps) {
  const can = useCan();
  const { mutateAsync } = useSaveTask(task?.id);
  const [isUploading, setUploading] = useState(false);
  const [initial] = useState<FormValues>(() => ({
    values: toTexts(
      FIELDS,
      task
        ? {
            ...task,
            tags: task.tags?.join(", "),
            dueDate: task.dueDate && dayOf(task.dueDate),
          }
        : { priority: "MEDIUM" }
    ),
    assignee: task?.assigneeId
      ? { id: task.assigneeId, name: task.assigneeName ?? "" }
      : null,
    files: toFiles(task?.attachmentFileIds, task?.attachmentFileUrls),
  }));
  const saved = task && initial.values;

  const form = useForm<FormValues>({
    defaultValues: initial,
    resolver: problemsResolver(({ values }) =>
      checkFields(FIELDS, values, saved)
    ),
  });

  const submit = async ({ values, assignee, files }: FormValues) => {
    const changes = toRequest(FIELDS, values, saved);
    if (changes.dueDate) changes.dueDate = endOfDay(values.dueDate);
    if (changes.tags !== undefined) changes.tags = toTags(values.tags);
    if (assignee?.id !== initial.assignee?.id) {
      changes.assigneeId = assignee?.id ?? null;
    }
    const ids = files.map((file) => file.fileId);
    if (ids.join() !== initial.files.map((file) => file.fileId).join()) {
      changes.attachmentFileIds = ids;
    }
    try {
      if (Object.keys(changes).length > 0) {
        // The API wants the title with every update
        await mutateAsync({ title: values.title.trim(), ...changes });
      }
      onClose();
    } catch (error) {
      applyServerErrors(form, error, {
        INVALID_DUE_DATE: "values.dueDate",
        ASSIGNEE_NOT_ACTIVE: "assignee",
      });
    }
  };

  return (
    <FormDialog
      form={form}
      onSubmit={submit}
      onClose={onClose}
      isUploading={isUploading}
      title={task ? "Edit task" : "New task"}
      description="Whoever it is assigned to gets a notification"
    >
      <FieldInputs fields={FIELDS.slice(0, 2)} className="sm:grid-cols-1" />
      {/* Anyone may choose at the start; later only a manager reassigns */}
      {(!task || can("tasks:assign")) && (
        <FormField
          control={form.control}
          name="assignee"
          render={({ field, fieldState }) => (
            <FormItem>
              <FormLabel htmlFor="task-assignee">Assigned to</FormLabel>
              <EmployeePicker
                id="task-assignee"
                placeholder="Unassigned"
                value={field.value}
                onChange={field.onChange}
                aria-invalid={!!fieldState.error}
              />
              <FormMessage />
            </FormItem>
          )}
        />
      )}
      <FieldInputs fields={FIELDS.slice(2, 4)} />
      <DateShortcuts
        shortcuts={[
          { label: "Today", date: dayOf(new Date()) },
          { label: "Tomorrow", date: dayOf(addDays(new Date(), 1)) },
          { label: "In a week", date: dayOf(addDays(new Date(), 7)) },
        ]}
        onSelect={(date) =>
          form.setValue("values.dueDate", date, {
            shouldDirty: true,
            shouldValidate: form.formState.isSubmitted,
          })
        }
      />
      <FieldInputs fields={FIELDS.slice(4)} />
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
