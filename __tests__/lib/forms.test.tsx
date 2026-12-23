import { act, renderHook } from "@testing-library/react";
import { AxiosError, AxiosHeaders, type AxiosResponse } from "axios";
import { useForm } from "react-hook-form";
import { applyServerErrors } from "@/lib/forms";

const apiError = (status: number, data: object) =>
  new AxiosError("failed", undefined, undefined, undefined, {
    status,
    data,
    headers: new AxiosHeaders(),
  } as AxiosResponse);

const setup = () =>
  renderHook(() => {
    const form = useForm({ defaultValues: { name: "", email: "" } });
    return { form, errors: form.formState.errors };
  }).result;

describe("applyServerErrors", () => {
  it("puts field errors under their fields and the rest on the form", () => {
    const result = setup();
    act(() =>
      applyServerErrors(
        result.current.form,
        apiError(422, {
          errors: [
            { field: "email", message: "Email is not valid" },
            { field: "somethingElse", message: "Not in this form" },
          ],
        })
      )
    );
    expect(result.current.errors.email?.message).toBe("Email is not valid");
    expect(result.current.errors.root?.server?.message).toBe(
      "Not in this form"
    );
  });

  it("places a business error on the field its code belongs to", () => {
    const result = setup();
    const error = apiError(409, { code: "DUPLICATE", detail: "Email in use" });
    act(() =>
      applyServerErrors(result.current.form, error, { DUPLICATE: "email" })
    );
    expect(result.current.errors.email?.message).toBe("Email in use");
    expect(result.current.errors.root).toBeUndefined();
  });

  it("shows any other error on the form", () => {
    const result = setup();
    act(() =>
      applyServerErrors(
        result.current.form,
        apiError(409, { detail: "The location is full" })
      )
    );
    expect(result.current.errors.root?.server?.message).toBe(
      "The location is full"
    );
  });
});
