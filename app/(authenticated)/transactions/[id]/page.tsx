import type { Metadata } from "next";
import { TransactionDetail } from "@/features/transactions";

export const metadata: Metadata = { title: "Transaction" };

export default async function TransactionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <TransactionDetail id={Number(id)} />;
}
