import type { VehicleKind } from "@/lib/constants/vehicles";
import type { FieldDef } from "@/lib/fields";

export interface FieldGroup {
  title: string;
  fields: FieldDef[];
}

export interface VehicleFields {
  identity: FieldDef[];
  /** Condition and specs; motorcycles have many, so they are grouped */
  specs: FieldGroup[];
  price: FieldDef[];
}

export const PURCHASE_PRICE = "purchasePrice";

const vin: FieldDef = {
  name: "vinNumber",
  label: "VIN",
  type: "text",
  required: true,
  length: 17,
  uppercase: true,
};

const plate = (maxLength: number): FieldDef => ({
  name: "registrationNumber",
  label: "Number plate",
  type: "text",
  maxLength,
  uppercase: true,
  permanent: true,
});

const mileage: FieldDef = {
  name: "mileageKm",
  label: "Mileage",
  type: "integer",
  unit: "km",
};

const CAR: VehicleFields = {
  identity: [
    vin,
    plate(32),
    {
      name: "year",
      label: "Year",
      type: "year",
      required: true,
      min: 1980,
      max: 2100,
    },
    { name: "color", label: "Colour", type: "text", maxLength: 32 },
  ],
  specs: [
    {
      title: "Condition and specs",
      fields: [
        mileage,
        { name: "engineCc", label: "Engine", type: "integer", unit: "cc" },
        { name: "doors", label: "Doors", type: "integer" },
        { name: "seats", label: "Seats", type: "integer" },
        {
          name: "cargoCapacityLiters",
          label: "Boot space",
          type: "integer",
          unit: "litres",
        },
        {
          name: "topSpeedKmh",
          label: "Top speed",
          type: "integer",
          unit: "km/h",
        },
        {
          name: "acceleration0To100",
          label: "0 to 100 km/h",
          type: "decimal",
          unit: "seconds",
        },
      ],
    },
  ],
  price: [
    { name: "purchaseDate", label: "Purchase date", type: "date" },
    { name: PURCHASE_PRICE, label: "Purchase price", type: "money" },
    { name: "sellingPrice", label: "Selling price", type: "money" },
  ],
};

const MOTORCYCLE: VehicleFields = {
  identity: [
    vin,
    plate(20),
    {
      name: "manufactureYear",
      label: "Year",
      type: "year",
      required: true,
      min: 1900,
      max: 2100,
    },
    { name: "color", label: "Colour", type: "text", maxLength: 50 },
    {
      name: "engineNumber",
      label: "Engine number",
      type: "text",
      maxLength: 50,
      permanent: true,
    },
    {
      name: "chassisNumber",
      label: "Chassis number",
      type: "text",
      maxLength: 50,
      permanent: true,
    },
    { name: "registrationDate", label: "Registered on", type: "date" },
  ],
  specs: [
    {
      title: "Condition and papers",
      fields: [
        mileage,
        { name: "previousOwners", label: "Previous owners", type: "integer" },
        {
          name: "insuranceExpiryDate",
          label: "Insurance valid until",
          type: "date",
        },
        {
          name: "pollutionCertificateExpiry",
          label: "Pollution certificate valid until",
          type: "date",
        },
        { name: "isFinanced", label: "Financed", type: "boolean" },
        { name: "isAccidental", label: "Had an accident", type: "boolean" },
        { name: "description", label: "Description", type: "textarea" },
      ],
    },
    {
      title: "Engine",
      fields: [
        { name: "engineType", label: "Engine type", type: "text" },
        {
          name: "maxPowerBhp",
          label: "Power",
          type: "decimal",
          unit: "bhp",
        },
        {
          name: "maxTorqueNm",
          label: "Torque",
          type: "decimal",
          unit: "Nm",
        },
        {
          name: "coolingSystem",
          label: "Cooling",
          type: "choice",
          options: [
            "AIR_COOLED",
            "LIQUID_COOLED",
            "OIL_COOLED",
            "AIR_OIL_COOLED",
          ],
        },
        {
          name: "fuelTankCapacity",
          label: "Fuel tank",
          type: "decimal",
          unit: "litres",
        },
        {
          name: "claimedMileageKmpl",
          label: "Claimed fuel economy",
          type: "decimal",
          unit: "km/l",
        },
      ],
    },
    {
      title: "Dimensions",
      fields: [
        { name: "lengthMm", label: "Length", type: "integer", unit: "mm" },
        { name: "widthMm", label: "Width", type: "integer", unit: "mm" },
        { name: "heightMm", label: "Height", type: "integer", unit: "mm" },
        {
          name: "wheelbaseMm",
          label: "Wheelbase",
          type: "integer",
          unit: "mm",
        },
        {
          name: "groundClearanceMm",
          label: "Ground clearance",
          type: "integer",
          unit: "mm",
        },
        {
          name: "kerbWeightKg",
          label: "Kerb weight",
          type: "integer",
          unit: "kg",
        },
      ],
    },
    {
      title: "Brakes, suspension and tyres",
      fields: [
        { name: "frontBrakeType", label: "Front brake", type: "text" },
        { name: "rearBrakeType", label: "Rear brake", type: "text" },
        { name: "absAvailable", label: "ABS", type: "boolean" },
        { name: "frontSuspension", label: "Front suspension", type: "text" },
        { name: "rearSuspension", label: "Rear suspension", type: "text" },
        { name: "frontTyreSize", label: "Front tyre", type: "text" },
        { name: "rearTyreSize", label: "Rear tyre", type: "text" },
      ],
    },
    {
      title: "Features",
      fields: [
        {
          name: "hasElectricStart",
          label: "Electric start",
          type: "boolean",
        },
        { name: "hasKickStart", label: "Kick start", type: "boolean" },
        {
          name: "hasDigitalConsole",
          label: "Digital console",
          type: "boolean",
        },
        { name: "hasUsbCharging", label: "USB charging", type: "boolean" },
        { name: "hasLedLights", label: "LED lights", type: "boolean" },
        {
          name: "additionalFeatures",
          label: "Other features",
          type: "textarea",
        },
      ],
    },
  ],
  price: [
    {
      name: "purchaseDate",
      label: "Purchase date",
      type: "date",
      required: true,
    },
    {
      name: PURCHASE_PRICE,
      label: "Purchase price",
      type: "money",
      required: true,
      positive: true,
    },
    {
      name: "sellingPrice",
      label: "Selling price",
      type: "money",
      positive: true,
    },
    {
      name: "minimumPrice",
      label: "Minimum price",
      type: "money",
      positive: true,
    },
  ],
};

export const VEHICLE_FIELDS: Record<VehicleKind, VehicleFields> = {
  car: CAR,
  motorcycle: MOTORCYCLE,
};
