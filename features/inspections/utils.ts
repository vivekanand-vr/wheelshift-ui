import type { VehicleKind } from "@/lib/constants/vehicles";
import { toFiles } from "@/features/vehicles/utils";
import type { CarInspection, Inspection, MotorcycleInspection } from "./types";

export function toInspection(
  kind: VehicleKind,
  data: CarInspection | MotorcycleInspection
): Inspection {
  const own =
    kind === "car"
      ? {
          vehicleId: (data as CarInspection).carId,
          vin: (data as CarInspection).carVin,
          passed: (data as CarInspection).inspectionPass,
        }
      : {
          vehicleId: (data as MotorcycleInspection).motorcycleId,
          vin: (data as MotorcycleInspection).motorcycleVin,
          passed: (data as MotorcycleInspection).passed,
          overallCondition: (data as MotorcycleInspection).overallCondition,
        };
  const { inspectionReportFileId: report, inspectionReportFileUrl: url } = data;
  return {
    kind,
    id: data.id,
    ...own,
    date: data.inspectionDate,
    inspectorName: data.inspectorName,
    repairCost: data.estimatedRepairCost,
    photos: toFiles(data.inspectionImageIds, data.inspectionImageUrls),
    report: report ? [{ fileId: report, url }] : [],
    data,
  };
}
