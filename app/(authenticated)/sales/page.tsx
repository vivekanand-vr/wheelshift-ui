import type { Metadata } from "next";
import { SalesFeature } from "@/features/sales";

export const metadata: Metadata = { title: "Sales" };

export default function SalesPage() {
  return <SalesFeature />;
}
