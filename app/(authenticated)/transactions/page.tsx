import type { Metadata } from "next";
import { TransactionsFeature } from "@/features/transactions";

export const metadata: Metadata = { title: "Transactions" };

export default function TransactionsPage() {
  return <TransactionsFeature />;
}
