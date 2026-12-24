import type { Metadata } from "next";
import { VehicleDetail } from "@/features/vehicles";

export const metadata: Metadata = { title: "Car" };

export default async function CarPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <VehicleDetail kind="car" id={Number(id)} />;
}
