import type { Metadata } from "next";
import { VehicleDetail } from "@/features/vehicles";

export const metadata: Metadata = { title: "Motorcycle" };

export default async function MotorcyclePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <VehicleDetail kind="motorcycle" id={Number(id)} />;
}
