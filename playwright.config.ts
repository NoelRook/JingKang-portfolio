import { defineConfig, devices } from "@playwright/test";

const url = "http://localhost:3100";

export default defineConfig({
  testDir: "tests/e2e",
  forbidOnly: !!process.env.CI,
  // Tests draw the room on the processor, so running many at once starves them.
  workers: 2,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  // The flag lets headless Chrome draw 3D without a graphics card.
  use: { baseURL: url, launchOptions: { args: ["--enable-unsafe-swiftshader"] } },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npm run build && npm run start -- -p 3100",
    url,
    reuseExistingServer: false,
    timeout: 180_000,
  },
});
