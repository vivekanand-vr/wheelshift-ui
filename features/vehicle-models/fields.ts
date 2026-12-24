import {
  FUEL_TYPES,
  MOTORCYCLE_TYPES,
  TRANSMISSION_TYPES,
  type VehicleKind,
} from "@/lib/constants/vehicles";
import type { FieldDef } from "@/lib/fields";

const PRICE: FieldDef = {
  name: "exShowroomPrice",
  label: "New price, ex-showroom",
  type: "money",
};

export const MODEL_FIELDS: Record<VehicleKind, FieldDef[]> = {
  car: [
    {
      name: "make",
      label: "Make",
      type: "text",
      required: true,
      maxLength: 64,
    },
    {
      name: "model",
      label: "Model",
      type: "text",
      required: true,
      maxLength: 64,
    },
    {
      name: "variant",
      label: "Variant",
      type: "text",
      required: true,
      maxLength: 64,
    },
    { name: "bodyType", label: "Body type", type: "text", maxLength: 32 },
    {
      name: "fuelType",
      label: "Fuel",
      type: "choice",
      options: FUEL_TYPES,
    },
    {
      name: "transmissionType",
      label: "Transmission",
      type: "choice",
      options: TRANSMISSION_TYPES,
    },
    { name: "gears", label: "Gears", type: "integer" },
    {
      name: "emissionNorm",
      label: "Emission norm",
      type: "text",
      maxLength: 32,
    },
    PRICE,
  ],
  motorcycle: [
    {
      name: "make",
      label: "Make",
      type: "text",
      required: true,
      maxLength: 100,
    },
    {
      name: "model",
      label: "Model",
      type: "text",
      required: true,
      maxLength: 100,
    },
    { name: "variant", label: "Variant", type: "text", maxLength: 100 },
    {
      name: "year",
      label: "Model year",
      type: "year",
      required: true,
      min: 1900,
      max: 2100,
    },
    {
      name: "vehicleType",
      label: "Type",
      type: "choice",
      required: true,
      options: MOTORCYCLE_TYPES,
    },
    {
      name: "fuelType",
      label: "Fuel",
      type: "choice",
      required: true,
      options: FUEL_TYPES,
    },
    {
      name: "transmissionType",
      label: "Transmission",
      type: "choice",
      required: true,
      options: TRANSMISSION_TYPES,
    },
    {
      name: "engineCapacity",
      label: "Engine",
      type: "integer",
      unit: "cc",
    },
    PRICE,
  ],
};
