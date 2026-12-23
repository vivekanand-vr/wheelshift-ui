import { fireEvent, render, screen } from "@testing-library/react";
import { RoleCard } from "@/features/access-control/components/roles/RoleCard";
import { RolePermissionsDialog } from "@/features/access-control/components/roles/RolePermissionsDialog";
import type { Role } from "@/features/access-control/types";

const permission = (id: number, resource: string, action: string) => ({
  id,
  resource,
  action,
  name: `${resource}:${action}`,
  createdAt: "",
  updatedAt: "",
});

const role: Role = {
  id: 1,
  name: "FINANCE",
  isSystem: true,
  permissions: [
    permission(1, "sales", "totals"),
    permission(2, "vehicle-models", "read"),
  ],
  createdAt: "",
  updatedAt: "",
};

describe("read-only roles", () => {
  it("offers viewing the permissions as the only action on a card", () => {
    const onView = jest.fn();
    render(<RoleCard role={role} onViewPermissions={onView} />);
    const buttons = screen.getAllByRole("button");
    expect(buttons).toHaveLength(1);
    fireEvent.click(buttons[0]);
    expect(onView).toHaveBeenCalledWith(role);
  });

  it("lists and filters the permissions without checkboxes", () => {
    render(<RolePermissionsDialog open onClose={jest.fn()} role={role} />);
    expect(screen.getByText("Finance Permissions")).toBeInTheDocument();
    expect(screen.getByText("Vehicle Models")).toBeInTheDocument();
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();

    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: "sales" },
    });
    expect(screen.getByText("Totals")).toBeInTheDocument();
    expect(screen.queryByText("Vehicle Models")).not.toBeInTheDocument();
  });
});
