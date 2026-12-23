import { differenceInCalendarDays, parseISO } from "date-fns";
import type { UploadedFile } from "@/components/common";
import type { VehicleOption } from "@/components/pickers";
import { VEHICLE_KINDS, type VehicleKind } from "@/lib/constants/vehicles";
import type { Car, Motorcycle, Vehicle, VehicleSummary } from "./types";

const joinName = (...parts: (string | number | undefined)[]) =>
  parts.filter(Boolean).join(" ");

export const toFiles = (
  ids: string[] = [],
  urls: string[] = []
): UploadedFile[] => ids.map((fileId, index) => ({ fileId, url: urls[index] }));

const photosOf = (data: Car | Motorcycle): UploadedFile[] => {
  const gallery = toFiles(data.galleryImageIds, data.galleryImageUrls);
  const main = data.primaryImageId;
  return main
    ? [
        { fileId: main, url: data.primaryImageUrl },
        ...gallery.filter((photo) => photo.fileId !== main),
      ]
    : gallery;
};

export function toVehicle(kind: VehicleKind, data: Car | Motorcycle): Vehicle {
  const model =
    kind === "car"
      ? {
          modelId: (data as Car).carModelId,
          make: (data as Car).carModelMake,
          model: (data as Car).carModelModel,
          variant: (data as Car).carModelVariant,
          year: (data as Car).year,
        }
      : {
          modelId: (data as Motorcycle).motorcycleModelId,
          make: (data as Motorcycle).make,
          model: (data as Motorcycle).model,
          variant: (data as Motorcycle).variant,
          year: (data as Motorcycle).manufactureYear,
        };

  return {
    kind,
    id: data.id,
    ...model,
    name: joinName(model.year, model.make, model.model, model.variant),
    vinNumber: data.vinNumber,
    registrationNumber: data.registrationNumber,
    color: data.color,
    mileageKm: data.mileageKm,
    status: data.status,
    locationId: data.storageLocationId,
    locationName: data.storageLocationName,
    purchaseDate: data.purchaseDate,
    purchasePrice: data.purchasePrice,
    sellingPrice: data.sellingPrice,
    createdAt: data.createdAt,
    photos: photosOf(data),
    documents: toFiles(data.documentFileIds, data.documentFileUrls),
    allowedActions: data.allowedActions ?? [],
    data,
  };
}

/** Days since the purchase, or since it was entered. Not for sold vehicles. */
export function daysInStock(
  { status, purchaseDate, createdAt }: Vehicle,
  today = new Date()
): number | undefined {
  const since = purchaseDate ?? createdAt;
  if (!since || status === "SOLD") return undefined;
  return Math.max(0, differenceInCalendarDays(today, parseISO(since)));
}

/** Selling price minus purchase price, and its share of the selling price */
export function marginOf(selling?: number, purchase?: number) {
  if (selling == null || purchase == null) return undefined;
  const amount = selling - purchase;
  return {
    amount,
    percent: selling > 0 ? Math.round((amount / selling) * 1000) / 10 : 0,
  };
}

/** A vehicle as the picker holds it */
export const toVehicleOption = (vehicle: Vehicle): VehicleOption => ({
  type: VEHICLE_KINDS[vehicle.kind].type,
  id: vehicle.id,
  name: vehicle.name,
  registrationNumber: vehicle.registrationNumber,
  sellingPrice: vehicle.sellingPrice,
});

/** The same from the summary of a record */
export const summaryOption = (
  vehicle?: VehicleSummary
): VehicleOption | undefined =>
  vehicle?.id
    ? {
        type: VEHICLE_KINDS[summaryKind(vehicle)].type,
        id: vehicle.id,
        name: summaryName(vehicle) ?? "",
        registrationNumber: vehicle.registrationNumber,
        sellingPrice: vehicle.sellingPrice,
      }
    : undefined;

export const kindOf = ({ type }: Pick<VehicleOption, "type">): VehicleKind =>
  type === "MOTORCYCLE" ? "motorcycle" : "car";

/** How a request names the chosen vehicle */
export const vehicleIdOf = ({ type, id }: VehicleOption) =>
  type === "MOTORCYCLE" ? { motorcycleId: id } : { carId: id };

/** Client and vehicle of a record, which the API wants with every update */
export const partiesOf = ({
  carId,
  motorcycleId,
  clientId,
}: {
  carId?: number;
  motorcycleId?: number;
  clientId?: number;
}) => ({
  clientId,
  ...(motorcycleId ? { motorcycleId } : { carId }),
});

/** "2021 Hyundai Santro Asta" from the summary that other records carry */
export const summaryName = (vehicle?: VehicleSummary) =>
  joinName(vehicle?.year, vehicle?.make, vehicle?.model, vehicle?.variant) ||
  vehicle?.vinNumber;

export const summaryKind = (vehicle?: VehicleSummary): VehicleKind =>
  vehicle?.type === "MOTORCYCLE" ? "motorcycle" : "car";
