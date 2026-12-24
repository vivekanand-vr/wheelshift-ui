import type { Metadata } from "next";
import { SaleDetail } from "@/features/sales";

export const metadata: Metadata = { title: "Sale" };

export default async function SalePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <SaleDetail id={Number(id)} />;
}
