import type { PermissionCode } from "@/lib/rbac";

export type VehicleKind = "car" | "motorcycle";

interface VehicleKindInfo {
  /** Value of `vehicleType` in the API */
  type: "CAR" | "MOTORCYCLE";
  /** Both the page and the API path */
  path: "/cars" | "/motorcycles";
  noun: string;
  nouns: string;
  title: string;
  write: PermissionCode;
}

/** Cars and motorcycles have the same screens; this is what differs. */
export const VEHICLE_KINDS: Record<VehicleKind, VehicleKindInfo> = {
  car: {
    type: "CAR",
    path: "/cars",
    noun: "car",
    nouns: "cars",
    title: "Cars",
    write: "cars:write",
  },
  motorcycle: {
    type: "MOTORCYCLE",
    path: "/motorcycles",
    noun: "motorcycle",
    nouns: "motorcycles",
    title: "Motorcycles",
    write: "motorcycles:write",
  },
};

export const FUEL_TYPES = [
  "PETROL",
  "DIESEL",
  "ELECTRIC",
  "HYBRID",
  "CNG",
  "LPG",
] as const;

export const TRANSMISSION_TYPES = [
  "MANUAL",
  "AUTOMATIC",
  "AMT",
  "CVT",
  "DCT",
] as const;

export const MOTORCYCLE_TYPES = [
  "MOTORCYCLE",
  "SCOOTER",
  "SPORT_BIKE",
  "CRUISER",
  "OFF_ROAD",
  "TOURING",
  "NAKED",
  "CAFE_RACER",
  "DIRT_BIKE",
  "MOPED",
] as const;

/** Ratings of a motorcycle inspection, from best to worst */
export const RATINGS = ["EXCELLENT", "GOOD", "FAIR", "POOR"] as const;

export const vehiclePath = (kind: VehicleKind, id: number) =>
  `${VEHICLE_KINDS[kind].path}/${id}`;

export const inspectionPath = (kind: VehicleKind, id: number) =>
  `/inspections${vehiclePath(kind, id)}`;

export const newInspectionPath = (kind: VehicleKind, id: number) =>
  `/inspections/new?${kind}=${id}`;
