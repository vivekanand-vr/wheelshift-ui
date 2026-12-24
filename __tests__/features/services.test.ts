import type { AxiosResponse } from "axios";
import { api } from "@/lib/api";
import { authApi } from "@/features/auth/api/services";
import { checkNewPassword } from "@/features/auth/validations/passwords";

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
