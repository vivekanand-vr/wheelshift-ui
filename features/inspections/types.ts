import type { UploadedFile } from "@/components/common";
import type { VehicleKind } from "@/lib/constants/vehicles";
import type { DtoWith } from "@/types";

export type CarInspection = DtoWith<"CarInspectionResponse", "id" | "carId">;
export type MotorcycleInspection = DtoWith<
  "MotorcycleInspectionResponse",
  "id" | "motorcycleId"
>;

/** What the screens need of an inspection of either kind */
export interface Inspection {
  kind: VehicleKind;
  id: number;
  vehicleId: number;
  vin?: string;
  date?: string;
  inspectorName?: string;
  /** Not set: no result yet */
  passed?: boolean;
  /** Motorcycles only */
  overallCondition?: string;
  repairCost?: number;
  photos: UploadedFile[];
  report: UploadedFile[];
  /** The full API record, for the fields that only one kind has */
  data: CarInspection | MotorcycleInspection;
}
