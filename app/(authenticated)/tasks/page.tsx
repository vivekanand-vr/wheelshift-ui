import type { Metadata } from "next";
import { TasksFeature } from "@/features/tasks";

export const metadata: Metadata = { title: "Tasks" };

export default function TasksPage() {
  return <TasksFeature />;
}
