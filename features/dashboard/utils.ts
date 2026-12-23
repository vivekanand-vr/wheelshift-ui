interface VehicleRef {
  vehicleType?: string;
  year?: number;
  make?: string;
  model?: string;
  vinNumber?: string;
}

/** "2022 Aston Martin Db 11", or the VIN when the model is unknown */
export const vehicleName = ({ year, make, model, vinNumber }: VehicleRef) =>
  [year, make, model].filter(Boolean).join(" ") || vinNumber;

/**
 * Where a vehicle in a dashboard list leads. The detail pages come with Stage 2;
 * then this becomes `/cars/{id}` and `/motorcycles/{id}`.
 */
export const vehicleHref = ({ vehicleType }: VehicleRef) =>
  vehicleType === "MOTORCYCLE" ? "/motorcycles" : "/cars";

/** plural(1, "sale") → "1 sale", plural(3, "sale") → "3 sales" */
export const plural = (
  count: number | undefined,
  one: string,
  many = `${one}s`
) => `${count ?? 0} ${count === 1 ? one : many}`;
