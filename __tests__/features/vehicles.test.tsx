import { fireEvent, render, screen } from "@testing-library/react";
import { CapacityBar } from "@/features/locations/components/CapacityBar";
import {
  checkVehicle,
  formFields,
  toFormValues,
  vehicleRequest,
} from "@/features/vehicles/form";
import { MoveVehicleDialog } from "@/features/vehicles/components/MoveVehicleDialog";
import type { Car, Motorcycle } from "@/features/vehicles/types";
import { daysInStock, marginOf, toVehicle } from "@/features/vehicles/utils";
import { vehicleHref } from "@/features/dashboard/utils";

const mockLocations = [
  { id: 1, name: "Here", totalCapacity: 10, availableCapacity: 5 },
  { id: 2, name: "Free", totalCapacity: 10, availableCapacity: 1 },
  { id: 3, name: "Packed", totalCapacity: 10, availableCapacity: 0 },
];
const mockMove = jest.fn().mockResolvedValue(undefined);
jest.mock("@/features/locations/api", () => ({
  useLocations: () => ({ data: mockLocations }),
}));
jest.mock("@/features/vehicles/api", () => ({
  useMoveVehicle: () => ({ mutateAsync: mockMove, isPending: false }),
}));

const car: Car = {
  id: 22,
  carModelId: 7,
  carModelMake: "Hyundai",
  carModelModel: "Santro",
  carModelVariant: "Sportz",
  year: 2020,
  vinNumber: "MALA851CLHM123456",
  registrationNumber: "KA01AB1234",
  status: "AVAILABLE",
  storageLocationId: 1,
  storageLocationName: "Here",
  purchaseDate: "2026-12-01",
  sellingPrice: 500000,
  primaryImageId: "b",
  primaryImageUrl: "/b",
  galleryImageIds: ["a", "b"],
  galleryImageUrls: ["/a", "/b"],
  features: { Sunroof: "Panoramic" },
};
const vehicle = toVehicle("car", car);

describe("vehicle", () => {
  it("has one shape for both kinds, with the main photo first and once", () => {
    expect(vehicle.name).toBe("2020 Hyundai Santro Sportz");
    expect(vehicle.photos.map((p) => p.fileId)).toEqual(["b", "a"]);
    const motorcycle: Motorcycle = {
      id: 3,
      make: "Honda",
      model: "Activa",
      manufactureYear: 2021,
    };
    expect(toVehicle("motorcycle", motorcycle).name).toBe("2021 Honda Activa");
  });

  it("counts days in stock, but not for sold vehicles", () => {
    const today = new Date(2026, 11, 23);
    expect(daysInStock(vehicle, today)).toBe(22);
    expect(daysInStock({ ...vehicle, status: "SOLD" }, today)).toBeUndefined();
  });

  it("has a margin only when both prices are known", () => {
    expect(marginOf(500000, 450000)).toEqual({ amount: 50000, percent: 10 });
    expect(marginOf(500000, undefined)).toBeUndefined();
  });

  it("is linked from dashboards when its id is known", () => {
    expect(vehicleHref({ vehicleType: "MOTORCYCLE", vehicleId: 4 })).toBe(
      "/motorcycles/4"
    );
    expect(vehicleHref({ carId: 5 })).toBe("/cars/5");
    expect(vehicleHref({})).toBeUndefined();
  });
});

describe("vehicle form", () => {
  const { all } = formFields("car", { editing: true, seesCost: false });
  const initial = toFormValues(all, vehicle);

  it("leaves the purchase price out of an edit without the right to see it", () => {
    expect(all.map((f) => f.name)).not.toContain("purchasePrice");
    const adding = formFields("car", { editing: false, seesCost: false });
    expect(adding.all.map((f) => f.name)).toContain("purchasePrice");
  });

  it("sends nothing when nothing changed", () => {
    expect(vehicleRequest("car", all, initial, initial)).toEqual({});
  });

  it("sends changed photos, features and model", () => {
    const changed = {
      ...initial,
      photos: [initial.photos[1], initial.photos[0]],
      features: [],
      model: { id: 8, make: "Hyundai", model: "i10" },
    };
    expect(vehicleRequest("car", all, changed, initial)).toEqual({
      primaryImageId: "a",
      galleryImageIds: ["b"],
      features: {},
      carModelId: 8,
    });
    expect(
      vehicleRequest("car", all, { ...initial, photos: [] }, initial)
    ).toEqual({ primaryImageId: "", galleryImageIds: [] });
  });

  it("asks a new vehicle for its model, VIN, year and location", () => {
    const fields = formFields("car", { editing: false, seesCost: false }).all;
    expect(Object.keys(checkVehicle(fields, toFormValues(fields)))).toEqual([
      "values.vinNumber",
      "values.year",
      "model",
      "location",
    ]);
  });

  it("finds features without a name, without a value or listed twice", () => {
    const features = [
      { name: "Sunroof", value: "Yes" },
      { name: "sunroof ", value: "No" },
      { name: "", value: "6" },
      { name: "Airbags", value: "" },
      { name: "", value: "" },
    ];
    expect(checkVehicle(all, { ...initial, features }, initial)).toEqual({
      "features.1.name": "This feature is listed twice",
      "features.2.name": "Enter a name",
      "features.3.value": "Enter a value",
    });
  });
});

describe("MoveVehicleDialog", () => {
  it("offers the other locations that have space", () => {
    const onClose = jest.fn();
    render(<MoveVehicleDialog vehicle={vehicle} onClose={onClose} />);
    expect(screen.queryByRole("radio", { name: /here/i })).toBeNull();
    expect(screen.getByRole("radio", { name: /packed/i })).toBeDisabled();
    fireEvent.click(screen.getByRole("radio", { name: /free/i }));
    fireEvent.click(screen.getByRole("button", { name: "Move to Free" }));
    expect(mockMove).toHaveBeenCalledWith({ locationId: 2, name: "Free" });
  });
});

describe("CapacityBar", () => {
  it("says in words how full a location is", () => {
    render(
      <CapacityBar
        location={{
          id: 1,
          name: "Hub",
          totalCapacity: 5,
          currentCarCount: 3,
          currentMotorcycleCount: 2,
          availableCapacity: 0,
        }}
      />
    );
    expect(screen.getByText("Full")).toBeInTheDocument();
    expect(screen.getByText("5 of 5 used")).toBeInTheDocument();
  });
});
