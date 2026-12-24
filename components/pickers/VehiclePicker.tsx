"use client";

import { useState } from "react";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api, unwrap } from "@/lib/api";
import { enumLabel, formatMoney } from "@/lib/format";
import type { ApiResponse, DtoWith, Page } from "@/types";
import { EntityPicker, PickerRow, type PickerProps } from "./EntityPicker";

type Car = DtoWith<"CarResponse", "id">;
type Motorcycle = DtoWith<"MotorcycleResponse", "id">;
type VehicleType = "CAR" | "MOTORCYCLE";

export interface VehicleOption {
  type: VehicleType;
  id: number;
  name: string;
  registrationNumber?: string;
  status?: string;
  sellingPrice?: number;
  primaryImageUrl?: string;
}

const joinName = (...parts: (string | number | undefined)[]) =>
  parts.filter(Boolean).join(" ");

const fromCar = (car: Car): VehicleOption => ({
  type: "CAR",
  id: car.id,
  name: joinName(
    car.year,
    car.carModelMake,
    car.carModelModel,
    car.carModelVariant
  ),
  registrationNumber: car.registrationNumber,
  status: car.status,
  sellingPrice: car.sellingPrice,
  primaryImageUrl: car.primaryImageUrl,
});

const fromMotorcycle = (motorcycle: Motorcycle): VehicleOption => ({
  type: "MOTORCYCLE",
  id: motorcycle.id,
  name: joinName(
    motorcycle.manufactureYear,
    motorcycle.make,
    motorcycle.model,
    motorcycle.variant
  ),
  registrationNumber: motorcycle.registrationNumber,
  status: motorcycle.status,
  sellingPrice: motorcycle.sellingPrice,
  primaryImageUrl: motorcycle.primaryImageUrl,
});

/** Cars have no free-text search, so ask for each meaning the text can have. */
export function carSearches(q: string): Record<string, string>[] {
  if (!q) return [{}];
  const [brand, ...model] = q.split(/\s+/);
  return model.length > 0
    ? [{ brand, model: model.join(" ") }, { brand: q }, { model: q }]
    : [{ brand: q }, { model: q }, { vin: q }];
}

const searchCars = async (q: string, status?: string) => {
  const pages = await Promise.all(
    carSearches(q).map(async (params) =>
      unwrap(
        await api.get<ApiResponse<Page<Car>>>("/cars/search", {
          params: { ...params, status },
        })
      )
    )
  );
  const cars = pages.flatMap((page) => page.content);
  return [...new Map(cars.map((car) => [car.id, car])).values()].map(fromCar);
};

const searchMotorcycles = async (q: string, status?: string) =>
  unwrap(
    await api.get<ApiResponse<Page<Motorcycle>>>("/motorcycles/search", {
      params: { searchTerm: q || undefined, status },
    })
  ).content.map(fromMotorcycle);

interface VehiclePickerProps extends PickerProps<VehicleOption> {
  /** Reservations need an available vehicle; a sale any that is not sold */
  only?: "available" | "unsold";
}

/** A car or a motorcycle: leads, reservations and sales are about one of them. */
export function VehiclePicker({ only, ...props }: VehiclePickerProps) {
  const [type, setType] = useState<VehicleType>(props.value?.type ?? "CAR");
  const status = only === "available" ? "AVAILABLE" : undefined;

  return (
    <EntityPicker
      placeholder="Select vehicle"
      {...props}
      searchPlaceholder={
        type === "CAR"
          ? "Search by make, model or VIN"
          : "Search by make, model, plate or VIN"
      }
      queryKey={["vehicles", type, only]}
      search={async (q) => {
        const find = type === "CAR" ? searchCars : searchMotorcycles;
        const vehicles = await find(q, status);
        return only === "unsold"
          ? vehicles.filter((vehicle) => vehicle.status !== "SOLD")
          : vehicles;
      }}
      getKey={(vehicle) => `${vehicle.type}-${vehicle.id}`}
      getLabel={(vehicle) =>
        joinName(
          vehicle.name,
          vehicle.registrationNumber && `(${vehicle.registrationNumber})`
        )
      }
      header={
        <Tabs
          value={type}
          onValueChange={(next) => setType(next as VehicleType)}
          className="p-2"
        >
          <TabsList className="w-full">
            <TabsTrigger value="CAR">{enumLabel("CAR")}</TabsTrigger>
            <TabsTrigger value="MOTORCYCLE">
              {enumLabel("MOTORCYCLE")}
            </TabsTrigger>
          </TabsList>
        </Tabs>
      }
      renderItem={(vehicle) => (
        <div className="flex items-center gap-3">
          {vehicle.primaryImageUrl && (
            // Signed URLs expire, so the image optimiser must not cache them
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={vehicle.primaryImageUrl}
              alt=""
              className="h-10 w-14 shrink-0 rounded-sm object-cover"
            />
          )}
          <div className="min-w-0 flex-1">
            <PickerRow
              title={vehicle.name}
              detail={
                <span className="font-mono">{vehicle.registrationNumber}</span>
              }
              aside={
                <div className="space-y-1">
                  <div className="tabular-nums">
                    {formatMoney(vehicle.sellingPrice)}
                  </div>
                  <StatusBadge status={vehicle.status} />
                </div>
              }
            />
          </div>
        </div>
      )}
    />
  );
}
