import type { UploadedFile } from "@/components/common";
import type { VehicleKind } from "@/lib/constants/vehicles";
import {
  checkFields,
  today,
  toRequest,
  toTexts,
  type FieldTexts,
} from "@/lib/fields";
import { allFields, OVERALL_CONDITION, REPORT_URL } from "./fields";
import type { Inspection } from "./types";

export interface InspectionFormValues {
  values: FieldTexts;
  photos: UploadedFile[];
  /** At most one file */
  report: UploadedFile[];
}

export const toFormValues = (
  kind: VehicleKind,
  inspection?: Inspection
): InspectionFormValues => ({
  values: toTexts(
    allFields(kind),
    inspection?.data ?? { inspectionDate: today() }
  ),
  photos: inspection?.photos ?? [],
  report: inspection?.report ?? [],
});

export const isWebLink = (text = "") => /^https?:\/\/\S+$/i.test(text.trim());

export function checkInspection(
  kind: VehicleKind,
  { values }: InspectionFormValues,
  initial?: InspectionFormValues
): Record<string, string> {
  const problems = checkFields(allFields(kind), values, initial?.values);
  const link = values[REPORT_URL];
  if (link?.trim() && !isWebLink(link)) {
    problems[`values.${REPORT_URL}`] = "Enter a link that starts with https://";
  }
  return problems;
}

const idsOf = (files: UploadedFile[]) => files.map((file) => file.fileId);

/**
 * The fields to save; for an existing inspection only what changed, so an
 * empty result means there is nothing to save.
 */
export function inspectionChanges(
  kind: VehicleKind,
  form: InspectionFormValues,
  initial?: InspectionFormValues
): Record<string, unknown> {
  const body = toRequest(allFields(kind), form.values, initial?.values);
  const photos = idsOf(form.photos);
  if (photos.join() !== idsOf(initial?.photos ?? []).join()) {
    body.inspectionImageIds = photos;
  }
  const [report = ""] = idsOf(form.report);
  const [before = ""] = idsOf(initial?.report ?? []);
  if (report !== before) body.inspectionReportFileId = report;
  return body;
}

/** What the API wants with every request, changed or not */
export const requiredParts = (
  kind: VehicleKind,
  vehicleId: number,
  { values }: InspectionFormValues
): Record<string, unknown> => ({
  inspectionDate: values.inspectionDate,
  ...(kind === "car"
    ? { carId: vehicleId }
    : {
        motorcycleId: vehicleId,
        overallCondition: values[OVERALL_CONDITION],
      }),
});
