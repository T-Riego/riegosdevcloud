import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/browser",
  timeout: 45000,
  workers: 1,
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:5387",
    viewport: { width: 1680, height: 881 },
    launchOptions: {
      args: [
        "--enable-webgl",
        "--use-angle=swiftshader",
        "--enable-unsafe-swiftshader",
      ],
    },
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  webServer: {
    command:
      "npm run build && npx vite preview --host 127.0.0.1 --port 5387 --strictPort",
    url: "http://127.0.0.1:5387",
    reuseExistingServer: false,
    timeout: 30000,
  },
});
