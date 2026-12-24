import type { AxiosResponse } from "axios";
import { api } from "@/lib/api";
import { authApi } from "@/features/auth/api/services";
import { checkNewPassword } from "@/features/auth/validations/passwords";
import {
  employeeRoleService,
  permissionService,
  resourceACLService,
  roleService,
} from "@/features/access-control/api/services";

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
    expect(user).toMatchObject({ employeeId: 1, roles: ["SUPER_ADMIN"] });
    expect(user).not.toHaveProperty("accessToken");
    expect(localStorage.getItem("accessToken")).toBe("token");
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

  it("changing the password goes on with the new token", async () => {
    localStorage.setItem("accessToken", "old");
    const put = jest
      .spyOn(api, "put")
      .mockResolvedValue(envelope({ accessToken: "new" }));
    await authApi.changePassword(" old password", "new password ");
    expect(put).toHaveBeenCalledWith("/auth/me/password", {
      currentPassword: " old password",
      newPassword: "new password ",
    });
    expect(localStorage.getItem("accessToken")).toBe("new");
  });

  it("new passwords have a length and are typed twice alike", () => {
    const check = (newPassword: string, confirmation = newPassword) =>
      Object.keys(checkNewPassword({ newPassword, confirmation }));
    expect(check("12345678")).toEqual([]);
    expect(check("1234567")).toEqual(["newPassword"]);
    expect(check("x".repeat(129))).toEqual(["newPassword"]);
    expect(check("12345678", "12345678 ")).toEqual(["confirmation"]);
  });
});
