import { defineConfig } from "@playwright/test";
export default defineConfig({
  testMatch: "arena.spec.js",
  timeout: 120000,
  workers: 1,
  use: {
    reducedMotion: "reduce",
    baseURL: process.env.DEMO_URL || "http://127.0.0.1:4194/",
    launchOptions: { args: ["--enable-unsafe-swiftshader"] },
  },
  webServer: process.env.DEMO_URL
    ? undefined
    : {
        command: "npm run preview -- --port 4194 --host 127.0.0.1 --strictPort",
        url: "http://127.0.0.1:4194/",
        reuseExistingServer: false,
      },
});
