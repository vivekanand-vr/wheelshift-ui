import { loginPath, pageAfterLogin } from "@/lib/returnTo";

describe("return to the page after signing in", () => {
  afterEach(() => window.history.replaceState(null, "", "/"));

  it("keeps the open page with its filters", () => {
    window.history.replaceState(null, "", "/cars?status=SOLD&page=2");
    const path = loginPath();
    expect(path).toBe("/login?next=%2Fcars%3Fstatus%3DSOLD%26page%3D2");
    expect(pageAfterLogin(path.slice("/login".length))).toBe(
      "/cars?status=SOLD&page=2"
    );
  });

  it("needs no detour for the start page", () => {
    for (const page of ["/", "/dashboard", "/login", "/login?next=%2Fcars"]) {
      window.history.replaceState(null, "", page);
      expect(loginPath()).toBe("/login");
    }
    expect(pageAfterLogin("")).toBe("/dashboard");
  });

  it.each([
    "https://evil.example/x",
    "//evil.example",
    "/\\evil.example",
    "/\t/evil.example",
    "/.//evil.example",
    "javascript:alert(1)",
    "/login?next=/login",
  ])("does not follow %j", (next) => {
    expect(pageAfterLogin(`?next=${encodeURIComponent(next)}`)).toBe(
      "/dashboard"
    );
  });
});
