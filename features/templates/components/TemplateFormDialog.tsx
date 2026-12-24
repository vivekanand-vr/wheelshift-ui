"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { FieldInputs, FormDialog, Warning } from "@/components/common";
import { Button } from "@/components/ui/button";
import {
  checkFields,
  problemsResolver,
  toTexts,
  type FieldDef,
  type FieldTexts,
} from "@/lib/fields";
import { applyServerErrors } from "@/lib/forms";
import { useAllTemplates, useSaveTemplate, type Template } from "../api";
import {
  CHANNEL_LABELS,
  EVENTS,
  knownVariables,
  templateName,
  unknownVariables,
  variablesOf,
} from "../utils";
import { TemplatePreview } from "./TemplateText";

const WHICH: FieldDef[] = [
  {
    name: "event",
    label: "Notification",
    type: "choice",
    options: EVENTS,
    required: true,
  },
  {
    name: "channel",
    label: "Channel",
    type: "choice",
    options: Object.keys(CHANNEL_LABELS),
    required: true,
  },
];
const TEXTS: FieldDef[] = [
  {
    name: "subject",
    label: "Subject",
    type: "text",
    required: true,
    maxLength: 255,
  },
  {
    name: "content",
    label: "Text",
    type: "textarea",
    required: true,
    maxLength: 5000,
  },
];

interface TemplateFormDialogProps {
  /** The template to edit; without it the dialog adds one */
  template?: Template;
  onClose: () => void;
}

export function TemplateFormDialog({
  template,
  onClose,
}: TemplateFormDialogProps) {
  const { mutateAsync } = useSaveTemplate(template?.id);
  const { data: all = [] } = useAllTemplates();
  const fields = template ? TEXTS : [...WHICH, ...TEXTS];
  const [initial] = useState(() => toTexts(fields, template));
  const form = useForm<{ values: FieldTexts }>({
    defaultValues: { values: initial },
    resolver: problemsResolver(({ values }) =>
      checkFields(fields, values, template && initial)
    ),
  });
  const values = useWatch({ control: form.control, name: "values" });

  const name = template?.name ?? values.event.toLowerCase();
  const channel = template?.channel ?? values.channel;
  const known = knownVariables(all, name);
  const unknown = unknownVariables(values.content, known);
  const replaced =
    !template &&
    all.some((other) => other.name === name && other.channel === channel);

  const insert = (variable: string) => {
    const { content } = form.getValues("values");
    const space = !content || /\s$/.test(content) ? "" : " ";
    form.setValue("values.content", `${content}${space}{{${variable}}}`, {
      shouldDirty: true,
      shouldValidate: true,
    });
    form.setFocus("values.content");
  };

  const submit = async ({ values }: { values: FieldTexts }) => {
    try {
      await mutateAsync({
        name,
        channel: channel as Template["channel"],
        locale: template?.locale ?? "en",
        subject: values.subject.trim(),
        content: values.content.trim(),
        // The list says what the notification offers, not what the text uses
        variables: known ?? variablesOf(values.content),
      });
      onClose();
    } catch (error) {
      applyServerErrors(form, error);
    }
  };

  return (
    <FormDialog
      form={form}
      onSubmit={submit}
      onClose={onClose}
      title={template ? "Edit template" : "Add template"}
      description={
        template
          ? `${templateName(name)}, ${CHANNEL_LABELS[channel]}`
          : "The words of one notification on one channel"
      }
    >
      {!template && <FieldInputs fields={WHICH} />}
      {replaced && (
        <Warning>
          There is a text for this already. Yours becomes the next version and
          is used from then on; the old one stays in the list.
        </Warning>
      )}
      <FieldInputs fields={TEXTS} className="sm:grid-cols-1 sm:*:col-span-1" />
      {known && (
        <div className="space-y-2">
          <p className="text-muted-foreground text-sm">
            Placeholders that are filled when it is sent:
          </p>
          <div className="flex flex-wrap gap-2">
            {known.map((variable) => (
              <Button
                key={variable}
                type="button"
                size="sm"
                variant="outline"
                className="font-mono text-xs"
                onClick={() => insert(variable)}
              >
                {`{{${variable}}}`}
              </Button>
            ))}
          </div>
        </div>
      )}
      {unknown.length > 0 && (
        <Warning>
          This notification does not know{" "}
          {unknown.map((variable) => `{{${variable}}}`).join(", ")}. The place
          would stay empty.
        </Warning>
      )}
      {values.content.trim() && (
        <TemplatePreview subject={values.subject} content={values.content} />
      )}
    </FormDialog>
  );
}
