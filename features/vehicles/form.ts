import type { UploadedFile } from "@/components/common";
import type { LocationOption } from "@/components/pickers";
import type { ModelOption } from "@/features/vehicle-models/components/ModelPicker";
import type { VehicleKind } from "@/lib/constants/vehicles";
import {
  checkFields,
  toRequest,
  toTexts,
  type FieldDef,
  type FieldTexts,
} from "@/lib/fields";
import { PURCHASE_PRICE, VEHICLE_FIELDS } from "./fields";
import type { Car, Vehicle } from "./types";

export interface VehicleFormValues {
  model: ModelOption | null;
  values: FieldTexts;
  /** Cars only: free pairs such as "Sunroof: Panoramic" */
  features: { name: string; value: string }[];
  photos: UploadedFile[];
  documents: UploadedFile[];
  /** Only for a new vehicle; later it is moved instead */
  location: LocationOption | null;
}

/**
 * The simple fields of the form. Someone who may not see the purchase price
 * can enter it once; afterwards the field is left out and the value stays.
 */
export function formFields(
  kind: VehicleKind,
  { editing, seesCost }: { editing: boolean; seesCost: boolean }
) {
  const { identity, specs, price } = VEHICLE_FIELDS[kind];
  const prices =
    editing && !seesCost
      ? price.filter((field) => field.name !== PURCHASE_PRICE)
      : price;
  return {
    identity,
    specs,
    price: prices,
    all: [...identity, ...specs.flatMap((group) => group.fields), ...prices],
  };
}

export function toFormValues(
  fields: readonly FieldDef[],
  vehicle?: Vehicle
): VehicleFormValues {
  return {
    model: vehicle?.modelId
      ? {
          id: vehicle.modelId,
          make: vehicle.make ?? "",
          model: vehicle.model ?? "",
          variant: vehicle.variant,
        }
      : null,
    values: toTexts(fields, vehicle?.data),
    features: Object.entries((vehicle?.data as Car)?.features ?? {}).map(
      ([name, value]) => ({ name, value })
    ),
    photos: vehicle?.photos ?? [],
    documents: vehicle?.documents ?? [],
    location: null,
  };
}

export function checkVehicle(
  fields: readonly FieldDef[],
  form: VehicleFormValues,
  initial?: VehicleFormValues
): Record<string, string> {
  const problems = checkFields(fields, form.values, initial?.values);
  if (!form.model) problems.model = "Select a make, model and variant";
  if (!initial && !form.location) problems.location = "Select a location";

  const names = new Set<string>();
  form.features.forEach(({ name, value }, index) => {
    const key = name.trim().toLowerCase();
    if (!key && !value.trim()) return; // an empty row is dropped
    if (!key) problems[`features.${index}.name`] = "Enter a name";
    else if (names.has(key))
      problems[`features.${index}.name`] = "This feature is listed twice";
    else if (!value.trim())
      problems[`features.${index}.value`] = "Enter a value";
    names.add(key);
  });
  return problems;
}

const idsOf = (files: UploadedFile[]) => files.map((file) => file.fileId);
const same = (a: unknown, b: unknown) =>
  JSON.stringify(a) === JSON.stringify(b);

/** The request body; for an existing vehicle only what changed. */
export function vehicleRequest(
  kind: VehicleKind,
  fields: readonly FieldDef[],
  form: VehicleFormValues,
  initial?: VehicleFormValues
): Record<string, unknown> {
  const body = toRequest(fields, form.values, initial?.values);

  if (form.model && form.model.id !== initial?.model?.id) {
    body[kind === "car" ? "carModelId" : "motorcycleModelId"] = form.model.id;
  }

  const [main = "", ...gallery] = idsOf(form.photos);
  if (!same(idsOf(form.photos), idsOf(initial?.photos ?? []))) {
    body.primaryImageId = main;
    body.galleryImageIds = gallery;
  }
  if (!same(idsOf(form.documents), idsOf(initial?.documents ?? []))) {
    body.documentFileIds = idsOf(form.documents);
  }

  if (kind === "car") {
    const toMap = (features: VehicleFormValues["features"]) =>
      Object.fromEntries(
        features
          .filter(({ name }) => name.trim())
          .map(({ name, value }) => [name.trim(), value.trim()])
      );
    const features = toMap(form.features);
    if (!same(features, toMap(initial?.features ?? [])))
      body.features = features;
  }

  if (!initial && form.location) body.storageLocationId = form.location.id;
  return body;
}
