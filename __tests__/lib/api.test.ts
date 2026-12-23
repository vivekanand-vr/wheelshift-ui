import { AxiosError, type AxiosAdapter, type AxiosResponse } from "axios";
import { toast } from "sonner";
import {
  api,
  getApiErrorMessage,
  toApiErrorResponse,
  toastApiError,
  unwrap,
} from "@/lib/api";

jest.mock("sonner", () => ({ toast: { error: jest.fn() } }));

const reply =
  (status: number, data: unknown): AxiosAdapter =>
  async (config) => {
    const response = { status, data, config } as AxiosResponse;
    if (status < 400) return response;
    throw new AxiosError(
      `Request failed with status code ${status}`,
      undefined,
      config,
      undefined,
      response
    );
  };

const failWith = (status: number, data: unknown) =>
  api.get("/x", { adapter: reply(status, data) }).then(
    () => Promise.reject(new Error("expected a failure")),
    (error: unknown) => error
  );

describe("API helpers", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, "error").mockImplementation(() => {});
  });

  it("unwraps the success envelope", async () => {
    const response = await api.get("/x", {
      adapter: reply(200, { success: true, message: "ok", data: [1, 2] }),
    });
    expect(unwrap(response)).toEqual([1, 2]);
  });

  it("reads the message from detail", async () => {
    const error = await failWith(409, {
      detail: "Car is reserved",
      code: "CAR_RESERVED",
    });
    expect(getApiErrorMessage(error, "Failed")).toBe("Car is reserved");
    expect(toApiErrorResponse(error, "Failed")).toMatchObject({
      detail: "Car is reserved",
      code: "CAR_RESERVED",
    });
  });

  it("prefers the field messages of a validation error", async () => {
    const error = await failWith(400, {
      detail: "One or more fields have validation errors",
      errors: [{ field: "title", message: "Title is required" }],
    });
    expect(getApiErrorMessage(error, "Failed")).toBe("Title is required");
  });

  it("never shows the raw axios message", async () => {
    expect(getApiErrorMessage(await failWith(400, null), "Failed")).toBe(
      "Failed"
    );
    expect(getApiErrorMessage(new AxiosError("Network Error"), "Failed")).toBe(
      "Could not reach the server. Check your connection and try again."
    );
  });

  it("shows one toast per failure", async () => {
    toastApiError(await failWith(403, { detail: "Not yours" }), "Failed");
    expect(toast.error).toHaveBeenCalledTimes(1);
    expect(toast.error).toHaveBeenCalledWith("Not yours");

    toastApiError(await failWith(409, { detail: "Conflict" }), "Failed");
    expect(toast.error).toHaveBeenCalledTimes(2);
  });

  it("does not log the access token", async () => {
    localStorage.setItem("accessToken", "secret-token");
    const log = jest.spyOn(console, "log").mockImplementation(() => {});
    await failWith(500, { detail: "Boom" });
    const logged = JSON.stringify([
      ...log.mock.calls,
      ...jest.mocked(console.error).mock.calls,
    ]);
    expect(logged).not.toContain("secret-token");
    localStorage.clear();
  });
});
