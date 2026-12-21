import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  use: {
    baseURL: "http://127.0.0.1:4217",
    launchOptions: { executablePath: process.env.CHROME_PATH || undefined },
  },
  webServer: {
    command: "python3 -m http.server 4217 --bind 127.0.0.1 --directory dist",
    url: "http://127.0.0.1:4217",
    reuseExistingServer: true,
  },
});
