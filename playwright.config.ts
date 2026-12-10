import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 45_000,
  use: {
    baseURL: "http://127.0.0.1:3105",
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: "pnpm exec next start -p 3105",
    url: "http://127.0.0.1:3105/api/health",
    reuseExistingServer: false,
    timeout: 60_000,
    env: {
      NEXT_PUBLIC_DEMO_MODE: process.env.NEXT_PUBLIC_DEMO_MODE ?? "true",
      SESSION_SECRET:
        process.env.SESSION_SECRET ?? "campo-liga-e2e-test-session-secret-0123456789abcdef",
    },
  },
});
