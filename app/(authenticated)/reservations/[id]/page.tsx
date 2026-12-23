import type { Metadata } from "next";
import { ReservationDetail } from "@/features/reservations";

export const metadata: Metadata = { title: "Reservation" };

export default async function ReservationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ReservationDetail id={Number(id)} />;
}
