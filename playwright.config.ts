import { defineConfig, devices } from "@playwright/test";

// Puerto propio y sin clave de IA: las pruebas E2E ejercitan el modo local y no generan costo.
const PORT = Number(process.env.E2E_PORT ?? 3211);

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 45_000,
  retries: 0,
  reporter: [["list"]],
  use: { baseURL: `http://localhost:${PORT}`, trace: "off" },
  webServer: {
    command: `npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    timeout: 120_000,
    env: { AI_PROVIDER: "none", GEMINI_API_KEY: "", CHAT_RATE_LIMIT_PER_MINUTE: "200" },
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
});
