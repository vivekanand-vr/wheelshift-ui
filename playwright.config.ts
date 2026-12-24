import { defineConfig } from "@playwright/test";

const baseURL = process.env.E2E_BASE_URL ?? "http://localhost:3000";

export default defineConfig({
  testDir: "./e2e",
  timeout: 90_000,
  expect: { timeout: 10_000 },
  // Each test makes its own records, so they can run side by side
  fullyParallel: true,
  workers: 2,
  reporter: [["list"]],
  use: {
    baseURL,
    // The installed browser, so nothing needs to be downloaded
    channel:
      process.env.E2E_CHANNEL ??
      (process.platform === "win32" ? "msedge" : "chrome"),
    viewport: { width: 1440, height: 950 },
    actionTimeout: 10_000,
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  webServer: {
    command: "npm run start",
    url: baseURL,
    reuseExistingServer: true,
  },
});
