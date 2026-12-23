import type { Metadata } from "next";
import { ClientDetail } from "@/features/clients";

export const metadata: Metadata = { title: "Client" };

export default async function ClientPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ClientDetail id={Number(id)} />;
}
