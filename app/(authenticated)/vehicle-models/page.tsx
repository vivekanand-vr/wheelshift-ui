import type { Metadata } from "next";
import { VehicleModelsFeature } from "@/features/vehicle-models";

export const metadata: Metadata = { title: "Vehicle models" };

export default function VehicleModelsPage() {
  return <VehicleModelsFeature />;
}
