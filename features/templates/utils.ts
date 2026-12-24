import { EVENT_GROUPS } from "@/features/notifications/utils";
import { enumLabel } from "@/lib/format";
import type { Template } from "./api";

/** Notifications that are really sent. The API names their text in lower case. */
export const EVENTS = EVENT_GROUPS.flatMap(({ events }) =>
  events.map(({ type }) => type as string)
);

/** "task_assigned" → "Task assigned" */
export const templateName = (name: string) => enumLabel(name.toUpperCase());

export const CHANNEL_LABELS: Record<string, string> = {
  IN_APP: "In app",
  EMAIL: "Email",
  PUSH: "Phone",
};

export interface TextPart {
  text: string;
  /** The name between the braces, when the part is a placeholder */
  variable?: string;
}

/** Cuts a text at its placeholders: "Hi {{name}}" → "Hi ", {{name}} */
export function partsOf(content: string): TextPart[] {
  return content
    .split(/(\{\{[^}]+\}\})/)
    .filter(Boolean)
    .map((text) => {
      const variable = /^\{\{([^}]+)\}\}$/.exec(text)?.[1].trim();
      return variable ? { text, variable } : { text };
    });
}

export const variablesOf = (content: string) => [
  ...new Set(partsOf(content).flatMap(({ variable }) => variable ?? [])),
];

const EXAMPLES: Record<string, string> = {
  inquiryId: "128",
  reservationId: "57",
  saleId: "31",
  vehicleId: "12",
  inspectionId: "84",
  hoursRemaining: "24",
  amount: "₹5,19,000",
  clientName: "Asha Rao",
  assignedBy: "Sales Manager",
  carModel: "Honda City 2021",
  carIdentifier: "KA 05 MB 1234",
  vehicleType: "Car",
  taskTitle: "Check the papers",
  dueDate: "4 Dec 2026",
  pickupDate: "4 Dec 2026",
};

/** Something to fill a placeholder with in the preview */
export const exampleOf = (variable: string) =>
  EXAMPLES[variable] ??
  enumLabel(variable.replace(/([a-z])([A-Z])/g, "$1_$2").toUpperCase());

/** What this notification can fill, or undefined when nobody wrote it down */
export const knownVariables = (
  templates: readonly Pick<Template, "name" | "variables">[],
  name: string
) => {
  const known = templates
    .filter((template) => template.name === name)
    .flatMap(({ variables }) => variables ?? []);
  return known.length > 0 ? [...new Set(known)] : undefined;
};

/** Placeholders that would stay empty, because the notification has no such data */
export const unknownVariables = (content: string, known?: readonly string[]) =>
  known ? variablesOf(content).filter((name) => !known.includes(name)) : [];
