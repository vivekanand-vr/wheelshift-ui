import type { DtoWith } from "./api";

/** Entry of the employee picker. Has no contact details, so any role may load it. */
export type EmployeeLookup = DtoWith<"EmployeeLookupResponse", "id" | "name">;

export type Employee = DtoWith<"EmployeeResponse", "id" | "name" | "email">;
