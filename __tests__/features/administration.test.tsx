import { render } from "@testing-library/react";
import type { AuditEntry } from "@/features/audit-log/api";
import { actionLabel, recordOf } from "@/features/audit-log/utils";
import { TemplateText } from "@/features/templates/components/TemplateText";
import {
  exampleOf,
  knownVariables,
  partsOf,
  unknownVariables,
  variablesOf,
} from "@/features/templates/utils";

describe("audit log", () => {
  const entry = (changes: Partial<AuditEntry>): AuditEntry => ({
    id: 1,
    category: "INQUIRY",
    entityId: 12,
    action: "UPDATE",
    ...changes,
  });

  it("links a line to its record while that exists", () => {
    expect(recordOf(entry({}))).toEqual({
      label: "Inquiry #12",
      href: "/leads/12",
    });
    expect(recordOf(entry({ action: "DELETE" }))?.href).toBeUndefined();
    expect(recordOf(entry({ category: "INSPECTION" }))?.href).toBeUndefined();
    expect(recordOf(entry({ category: "SYSTEM" }))).toBeUndefined();
  });

  it("names actions in plain words", () => {
    expect(actionLabel("CREATE_DATA_SCOPE")).toBe("Data limit added");
    expect(actionLabel("ASSIGN_ROLE")).toBe("Assign role");
  });
});

describe("notification templates", () => {
  const text = 'Task "{{taskTitle}}" is due {{ dueDate }}.';

  it("cuts a text at its placeholders without losing any of it", () => {
    expect(partsOf(text).map((part) => part.text)).toEqual([
      'Task "',
      "{{taskTitle}}",
      '" is due ',
      "{{ dueDate }}",
      ".",
    ]);
    expect(variablesOf(`${text} {{taskTitle}}`)).toEqual([
      "taskTitle",
      "dueDate",
    ]);
    expect(partsOf("{{}} { x }")).toEqual([{ text: "{{}} { x }" }]);
  });

  it("finds placeholders the notification cannot fill", () => {
    const known = knownVariables(
      [
        { name: "task_assigned", variables: ["taskTitle"] },
        { name: "sale_completed", variables: ["dueDate"] },
      ],
      "task_assigned"
    );
    expect(unknownVariables(text, known)).toEqual(["dueDate"]);
    // Nothing is known about this one, so there is nothing to warn about
    expect(unknownVariables(text, knownVariables([], "x"))).toEqual([]);
  });

  it("fills the preview with examples", () => {
    const { container } = render(<TemplateText content={text} filled />);
    expect(container).toHaveTextContent(
      'Task "Check the papers" is due 4 Dec 2026.'
    );
    expect(exampleOf("newOwnerName")).toBe("New owner name");
  });
});
