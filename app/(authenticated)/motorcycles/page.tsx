import type { Metadata } from "next";
import { VehiclesFeature } from "@/features/vehicles";

export const metadata: Metadata = { title: "Motorcycles" };

export default function MotorcyclesPage() {
  return <VehiclesFeature kind="motorcycle" />;
}
