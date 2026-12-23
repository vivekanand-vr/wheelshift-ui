import type { Metadata } from "next";
import { NewVehicle } from "@/features/vehicles";

export const metadata: Metadata = { title: "Add motorcycle" };

export default function NewMotorcyclePage() {
  return <NewVehicle kind="motorcycle" />;
}
