const { defineConfig } = require("@playwright/test");
const url = "http://127.0.0.1:8123";
module.exports = defineConfig({
  testDir: "tools",
  testMatch: "pages.spec.js",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: "list",
  use: { baseURL: url, browserName: "chromium" },
  webServer: { command: "node tools/serve.js", url, reuseExistingServer: false }
});
