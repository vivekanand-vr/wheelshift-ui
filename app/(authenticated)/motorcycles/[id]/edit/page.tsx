import type { Metadata } from "next";
import { EditVehicle } from "@/features/vehicles";

export const metadata: Metadata = { title: "Edit motorcycle" };

export default async function EditMotorcyclePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EditVehicle kind="motorcycle" id={Number(id)} />;
}
