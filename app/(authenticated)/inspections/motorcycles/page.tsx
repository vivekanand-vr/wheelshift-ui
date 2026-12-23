import type { Metadata } from "next";
import { InspectionHistory } from "@/features/inspections";

export const metadata: Metadata = { title: "Motorcycle inspections" };

export default function MotorcycleInspectionsPage() {
  return <InspectionHistory kind="motorcycle" />;
}
