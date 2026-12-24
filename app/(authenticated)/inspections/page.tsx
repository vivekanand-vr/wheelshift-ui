import type { Metadata } from "next";
import { InspectionHistory } from "@/features/inspections";

export const metadata: Metadata = { title: "Inspections" };

export default function InspectionsPage() {
  return <InspectionHistory kind="car" />;
}
