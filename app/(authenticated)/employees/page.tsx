import type { Metadata } from "next";
import { EmployeesFeature } from "@/features/employees";

export const metadata: Metadata = { title: "Employees" };

export default function EmployeesPage() {
  return <EmployeesFeature />;
}
