import type { Metadata } from "next";
import { EditVehicle } from "@/features/vehicles";

export const metadata: Metadata = { title: "Edit car" };

export default async function EditCarPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EditVehicle kind="car" id={Number(id)} />;
}
