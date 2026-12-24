"use client";

import { useEmployee } from "../api";

/** For records that only keep the id of an employee */
export function EmployeeName({ id }: { id: number }) {
  const { data } = useEmployee(id);
  return <>{data?.name ?? `Employee #${id}`}</>;
}
