import type { FieldDef } from "@/lib/fields";

export const CLIENT_FIELDS: FieldDef[] = [
  {
    name: "name",
    label: "Name",
    type: "text",
    required: true,
    maxLength: 128,
  },
  {
    name: "email",
    label: "Email",
    type: "email",
    required: true,
    maxLength: 128,
  },
  { name: "phone", label: "Phone", type: "text", maxLength: 32 },
  { name: "location", label: "City", type: "text", maxLength: 128 },
];
