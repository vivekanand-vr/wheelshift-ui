import { RATINGS, type VehicleKind } from "@/lib/constants/vehicles";
import type { FieldDef } from "@/lib/fields";

const notes = (name: string, label: string): FieldDef => ({
  name,
  label,
  type: "textarea",
});

const rating = (name: string, label: string): FieldDef => ({
  name,
  label,
  type: "choice",
  options: RATINGS,
  buttons: true,
});

const yesNo = (name: string, label: string): FieldDef => ({
  name,
  label,
  type: "boolean",
  buttons: true,
});

const result = (name: string): FieldDef => ({
  ...yesNo(name, "Pass or fail"),
  answers: ["Pass", "Fail"],
});

const date: FieldDef = {
  name: "inspectionDate",
  label: "Inspection date",
  type: "date",
  required: true,
  notFuture: true,
};

const repairCost: FieldDef = {
  name: "estimatedRepairCost",
  label: "Estimated repair cost",
  type: "money",
  unit: "₹",
};

export const OVERALL_CONDITION = "overallCondition";
export const REPORT_URL = "reportUrl";

export interface InspectionFields {
  date: FieldDef[];
  checklist: FieldDef[];
  repairs: FieldDef[];
  result: FieldDef[];
  /** Shown with the report file */
  report: FieldDef[];
}

/** Cars get notes, motorcycles get ratings: the API keeps them that way. */
export const INSPECTION_FIELDS: Record<VehicleKind, InspectionFields> = {
  car: {
    date: [date],
    checklist: [
      notes("exteriorCondition", "Exterior"),
      notes("interiorCondition", "Interior"),
      notes("mechanicalCondition", "Mechanical"),
      notes("electricalCondition", "Electrical"),
    ],
    repairs: [
      notes("accidentHistory", "Accident history"),
      notes("requiredRepairs", "Repairs needed"),
      repairCost,
    ],
    result: [result("inspectionPass")],
    report: [
      {
        name: REPORT_URL,
        label: "Link to an external report",
        type: "text",
        maxLength: 512,
      },
    ],
  },
  motorcycle: {
    date: [date],
    checklist: [
      rating("engineCondition", "Engine"),
      rating("transmissionCondition", "Transmission"),
      rating("suspensionCondition", "Suspension"),
      rating("brakeCondition", "Brakes"),
      rating("tyreCondition", "Tyres"),
      rating("electricalCondition", "Electrical"),
      rating("bodyCondition", "Body"),
    ],
    repairs: [
      yesNo("hasAccidentHistory", "Accident history"),
      yesNo("requiresRepair", "Needs repair"),
      notes("repairNotes", "Repair notes"),
      repairCost,
    ],
    result: [
      { ...rating(OVERALL_CONDITION, "Overall condition"), required: true },
      result("passed"),
      notes("notes", "Notes"),
    ],
    report: [],
  },
};

export const allFields = (kind: VehicleKind): FieldDef[] =>
  Object.values(INSPECTION_FIELDS[kind]).flat();
