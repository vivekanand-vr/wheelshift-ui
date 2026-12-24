import type { Metadata } from "next";
import { InspectionQueue } from "@/features/inspections";

export const metadata: Metadata = { title: "To inspect" };

export default function InspectionQueuePage() {
  return <InspectionQueue />;
}
