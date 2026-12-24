import { redirect } from "next/navigation";

/** A task opens beside the board. */
export default async function TaskPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  redirect(`/tasks?task=${Number(id)}`);
}
