import { vehiclePath } from "@/lib/constants/vehicles";

interface VehicleRef {
  vehicleType?: string;
  vehicleId?: number;
  carId?: number;
  year?: number;
  make?: string;
  model?: string;
  vinNumber?: string;
}

/** "2022 Aston Martin Db 11", or the VIN when the model is unknown */
export const vehicleName = ({ year, make, model, vinNumber }: VehicleRef) =>
  [year, make, model].filter(Boolean).join(" ") || vinNumber;

/** Detail page of a vehicle in a dashboard list */
export const vehicleHref = ({ vehicleType, vehicleId, carId }: VehicleRef) => {
  const id = vehicleId ?? carId;
  if (!id) return undefined;
  return vehiclePath(vehicleType === "MOTORCYCLE" ? "motorcycle" : "car", id);
};

/** plural(1, "sale") → "1 sale", plural(3, "sale") → "3 sales" */
export const plural = (
  count: number | undefined,
  one: string,
  many = `${one}s`
) => `${count ?? 0} ${count === 1 ? one : many}`;
