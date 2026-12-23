import type { Metadata } from "next";
import { LocationDetail } from "@/features/locations";

export const metadata: Metadata = { title: "Location" };

export default async function LocationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <LocationDetail id={Number(id)} />;
}
