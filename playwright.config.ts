import { defineConfig, devices } from "@playwright/test";

// Puerto propio y sin clave de IA: las pruebas E2E ejercitan el modo local y no generan costo.
// Con E2E_BASE_URL (por ejemplo, https://becaguia.vercel.app) se prueban contra el sitio publicado.
const PORT = Number(process.env.E2E_PORT ?? 3211);
const REMOTE = process.env.E2E_BASE_URL;

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 45_000,
  retries: 0,
  reporter: [["list"]],
  use: { baseURL: REMOTE ?? `http://localhost:${PORT}`, trace: "off" },
  webServer: REMOTE
    ? undefined
    : {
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
