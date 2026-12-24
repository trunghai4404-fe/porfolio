import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: "list",
  use: {
    baseURL: "http://localhost:3101",
    channel: "chrome",
    trace: "off",
  },
  webServer: {
    command: "pnpm exec next start --port 3101",
    url: "http://localhost:3101/en",
    reuseExistingServer: !process.env.CI,
    timeout: 60000,
  },
});
