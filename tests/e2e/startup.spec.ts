import { spawn, type ChildProcess } from "node:child_process";
import { expect, test } from "@playwright/test";

// Revisión 1, ítem 1: el escenario se verifica por HTTP en el arranque de producción
// (`npm run start` sobre el build del webServer), con una base que no se puede abrir.
const PORT = 3191;
const BASE = `http://localhost:${PORT}`;

async function waitForHttp(url: string, child: ChildProcess, timeoutMs = 60_000): Promise<Response> {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    if (child.exitCode !== null) throw new Error(`el servidor terminó con código ${child.exitCode}`);
    try {
      return await fetch(url);
    } catch {
      await new Promise((r) => setTimeout(r, 500));
    }
  }
  throw new Error("el servidor no respondió a tiempo");
}

test.describe("Requirement: Arranque de la aplicación (producción)", () => {
  test("Scenario: Base de datos inaccesible", async ({}, testInfo) => {
    test.skip(testInfo.project.name !== "desktop-1366", "un solo arranque basta");
    const child = spawn("npm", ["run", "start"], {
      env: {
        ...process.env,
        PORT: String(PORT),
        DATABASE_URL: "file:/dev/null/fauna-review.db",
        APP_BASE_URL: BASE,
        PRISMA_HIDE_UPDATE_MESSAGE: "1",
      },
      stdio: "pipe",
      detached: true,
    });
    try {
      const health = await waitForHttp(`${BASE}/api/health`, child);
      expect(health.status).toBe(503);
      expect(await health.json()).toEqual({ status: "error" });
      // Sin migraciones aplicadas, las rutas normales no se habilitan.
      const home = await fetch(`${BASE}/`);
      expect(home.status).toBe(503);
    } finally {
      if (child.pid && child.exitCode === null) process.kill(-child.pid, "SIGTERM");
    }
  });
});
