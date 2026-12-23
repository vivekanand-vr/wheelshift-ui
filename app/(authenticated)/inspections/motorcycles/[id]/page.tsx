import type { Metadata } from "next";
import { InspectionDetail } from "@/features/inspections";

export const metadata: Metadata = { title: "Motorcycle inspection" };

export default async function InspectionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <InspectionDetail kind="motorcycle" id={Number(id)} />;
}
