import type { UploadedFile } from "@/components/common";
import type { VehicleKind } from "@/lib/constants/vehicles";
import type { Dto, DtoWith } from "@/types";

export type Car = DtoWith<"CarResponse", "id">;
export type Motorcycle = DtoWith<"MotorcycleResponse", "id">;
export type Movement = DtoWith<"VehicleMovementResponse", "id">;

/** The vehicle of a lead, reservation, sale, transaction or event */
export type VehicleSummary = Dto<"VehicleSummaryResponse">;

/** What the screens need of a car or a motorcycle, under one set of names */
export interface Vehicle {
  kind: VehicleKind;
  id: number;
  /** "2022 Aston Martin Db 11 V12" */
  name: string;
  modelId?: number;
  make?: string;
  model?: string;
  variant?: string;
  year?: number;
  vinNumber?: string;
  registrationNumber?: string;
  color?: string;
  mileageKm?: number;
  status?: string;
  locationId?: number;
  locationName?: string;
  purchaseDate?: string;
  /** Sent to administrators only */
  purchasePrice?: number;
  sellingPrice?: number;
  createdAt?: string;
  /** The main photo comes first */
  photos: UploadedFile[];
  documents: UploadedFile[];
  allowedActions: string[];
  /** The full API record, for the fields that only one kind has */
  data: Car | Motorcycle;
}
