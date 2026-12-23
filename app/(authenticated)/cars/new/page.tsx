import type { Metadata } from "next";
import { NewVehicle } from "@/features/vehicles";

export const metadata: Metadata = { title: "Add car" };

export default function NewCarPage() {
  return <NewVehicle kind="car" />;
}
