import { defineConfig, devices } from "@playwright/test";

// D-001-03: smoke y e2e contra la app construida (`npm run build` + `npm run start`) con un
// sqlite temporal nuevo en cada ejecución.
const PORT = Number(process.env.E2E_PORT ?? 3100);
const BASE_URL = `http://localhost:${PORT}`;
export const E2E_DB_FILE = "tests/.tmp/e2e.db";
// 035: secreto JWT de pruebas (los arranques que lanzan los propios tests heredan process.env).
process.env.AUTH_SECRET ??= "secreto-e2e-de-pruebas-con-mas-de-32-caracteres";

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: { baseURL: BASE_URL, trace: "retain-on-failure" },
  projects: [
    { name: "desktop-1366", use: { ...devices["Desktop Chrome"], viewport: { width: 1366, height: 768 } } },
    { name: "mobile-390", use: { ...devices["Desktop Chrome"], viewport: { width: 390, height: 844 }, hasTouch: true } },
  ],
  webServer: {
    command: "rm -rf tests/.tmp && npm run build && npm run start",
    url: `${BASE_URL}/api/health`,
    timeout: 300_000,
    reuseExistingServer: false,
    env: {
      PORT: String(PORT),
      DATABASE_URL: `file:./${E2E_DB_FILE}`,
      APP_BASE_URL: BASE_URL,
      AUTH_SECRET: process.env.AUTH_SECRET,
      // 035: habilita la pantalla de prueba app/(app)/(admin)/prueba-administracion.
      E2E_TEST_PAGES: "1",
      PRISMA_HIDE_UPDATE_MESSAGE: "1",
      NEXT_TELEMETRY_DISABLED: "1",
    },
  },
});
