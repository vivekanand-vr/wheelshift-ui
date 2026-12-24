import type { FieldDef } from "@/lib/fields";

export const LOCATION_FIELDS: FieldDef[] = [
  {
    name: "name",
    label: "Name",
    type: "text",
    required: true,
    maxLength: 128,
  },
  {
    name: "totalCapacity",
    label: "Total capacity",
    type: "integer",
    required: true,
    min: 1,
    unit: "vehicles",
  },
  {
    name: "address",
    label: "Address",
    type: "textarea",
    required: true,
    maxLength: 256,
  },
  {
    name: "contactPerson",
    label: "Contact person",
    type: "text",
    maxLength: 64,
  },
  {
    name: "contactNumber",
    label: "Contact number",
    type: "text",
    maxLength: 32,
  },
];
