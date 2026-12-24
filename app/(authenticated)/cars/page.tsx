import type { Metadata } from "next";
import { VehiclesFeature } from "@/features/vehicles";

export const metadata: Metadata = { title: "Cars" };

export default function CarsPage() {
  return <VehiclesFeature kind="car" />;
}
