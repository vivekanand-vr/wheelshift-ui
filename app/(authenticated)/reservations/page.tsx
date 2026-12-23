import type { Metadata } from "next";
import { ReservationsFeature } from "@/features/reservations";

export const metadata: Metadata = { title: "Reservations" };

export default function ReservationsPage() {
  return <ReservationsFeature />;
}
