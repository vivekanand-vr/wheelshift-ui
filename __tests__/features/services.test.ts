import type { AxiosResponse } from "axios";
import { api } from "@/lib/api";
import { authApi } from "@/features/auth/api/services";
import {
  employeeRoleService,
  permissionService,
  resourceACLService,
  roleService,
} from "@/features/access-control/api/services";
import { employeesApi, tasksApi } from "@/features/tasks/api/services";

const envelope = (data: unknown) =>
  ({ data: { success: true, message: "ok", data } }) as AxiosResponse;

describe("services", () => {
  afterEach(() => {
    jest.restoreAllMocks();
    localStorage.clear();
  });

  it("login stores the token and returns the user", async () => {
    jest.spyOn(api, "post").mockResolvedValue(
      envelope({
        employeeId: 1,
        name: "Test",
        roles: ["SUPER_ADMIN"],
        permissions: [],
        accessToken: "token",
      })
    );
    const user = await authApi.login({ email: "a@b.example", password: "x" });
    expect(user).toMatchObject({ employeeId: 1, role: "SUPER_ADMIN" });
    expect(localStorage.getItem("accessToken")).toBe("token");
  });

  it("the assign dialog uses the employee lookup, which every role may call", async () => {
    const get = jest
      .spyOn(api, "get")
      .mockResolvedValue(envelope({ content: [], totalPages: 0 }));
    await employeesApi.lookupEmployees({ page: 1, pageSize: 10, search: "a" });
    expect(get).toHaveBeenCalledWith(
      "/employees/lookup?status=ACTIVE&page=0&size=10&q=a"
    );
  });

  it("access-control reads return the inner data", async () => {
    const rows = [{ id: 1 }];
    jest.spyOn(api, "get").mockResolvedValue(envelope(rows));
    await expect(roleService.getAllRoles()).resolves.toEqual(rows);
    await expect(permissionService.getAllPermissions()).resolves.toEqual(rows);
    await expect(employeeRoleService.getEmployeeRoles(1)).resolves.toEqual(
      rows
    );
    await expect(resourceACLService.getResourceACLs("CAR", 1)).resolves.toEqual(
      rows
    );
  });

  it("task actions send JSON bodies", async () => {
    const put = jest.spyOn(api, "put").mockResolvedValue(envelope(null));
    const del = jest.spyOn(api, "delete").mockResolvedValue(envelope(null));
    await tasksApi.updateTaskStatus("5", "REVIEW");
    await tasksApi.assignTask("5", "7");
    await tasksApi.unassignTask("5");
    expect(put).toHaveBeenCalledWith("/tasks/5/status", { status: "REVIEW" });
    expect(put).toHaveBeenCalledWith("/tasks/5/assign", { employeeId: 7 });
    expect(del).toHaveBeenCalledWith("/tasks/5/assignee");
  });
});
