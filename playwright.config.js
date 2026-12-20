const { defineConfig } = require("@playwright/test");
module.exports = defineConfig({
  testDir: "tests",
  workers: 3,
  timeout: 60000,
  use: {
    baseURL: "http://localhost:8080",
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  },
  projects: ["chromium", "firefox", "webkit"].map((browserName) => ({
    name: browserName,
    use: { browserName },
  })),
});
