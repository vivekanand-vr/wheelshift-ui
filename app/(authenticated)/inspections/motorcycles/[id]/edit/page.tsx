import type { Metadata } from "next";
import { EditInspection } from "@/features/inspections";

export const metadata: Metadata = { title: "Edit inspection" };

export default async function EditInspectionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EditInspection kind="motorcycle" id={Number(id)} />;
}
