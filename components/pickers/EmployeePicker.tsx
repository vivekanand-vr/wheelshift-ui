"use client";

import { UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api, unwrap } from "@/lib/api";
import { enumLabel } from "@/lib/format";
import { useAppSelector } from "@/lib/redux/store";
import type { ApiResponse, EmployeeLookup, Page, UserRole } from "@/types";
import { EntityPicker, PickerRow, type PickerProps } from "./EntityPicker";

/** The part a form keeps; the lookup returns more. */
export type EmployeeOption = Pick<EmployeeLookup, "id" | "name"> &
  Partial<EmployeeLookup>;

interface EmployeePickerProps extends PickerProps<EmployeeOption> {
  role?: UserRole;
  /** What choosing oneself is called; null leaves the shortcut out */
  meLabel?: string | null;
  isUnavailable?: (employee: EmployeeOption) => boolean;
}

/** Active employees. Any signed-in user may load them. */
export function EmployeePicker({
  role,
  meLabel = "Assign to me",
  isUnavailable,
  ...props
}: EmployeePickerProps) {
  const user = useAppSelector((state) => state.auth.user);

  return (
    <EntityPicker
      placeholder="Select employee"
      searchPlaceholder="Search by name or email"
      {...props}
      queryKey={["employees", role]}
      search={async (q) =>
        unwrap(
          await api.get<ApiResponse<Page<EmployeeOption>>>(
            "/employees/lookup",
            { params: { q: q || undefined, role, status: "ACTIVE" } }
          )
        ).content
      }
      getKey={(employee) => employee.id}
      getLabel={(employee) => employee.name}
      isItemDisabled={isUnavailable}
      renderItem={(employee) => (
        <PickerRow
          title={employee.name}
          detail={employee.position}
          aside={employee.roles?.map(enumLabel).join(", ")}
        />
      )}
      footer={
        user && meLabel && (!role || user.roles.includes(role))
          ? (close) => (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="w-full justify-start"
                onClick={() => {
                  props.onChange({ id: user.employeeId, name: user.name });
                  close();
                }}
              >
                <UserCheck />
                {meLabel}
              </Button>
            )
          : undefined
      }
    />
  );
}
