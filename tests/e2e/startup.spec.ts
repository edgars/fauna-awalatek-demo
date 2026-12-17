import { spawn, type ChildProcess } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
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

function startServer(databaseUrl: string): ChildProcess {
  return spawn("npm", ["run", "start"], {
    env: {
      ...process.env,
      PORT: String(PORT),
      DATABASE_URL: databaseUrl,
      APP_BASE_URL: BASE,
      PRISMA_HIDE_UPDATE_MESSAGE: "1",
    },
    stdio: "pipe",
    detached: true,
  });
}

async function expectDegraded(child: ChildProcess) {
  try {
    const health = await waitForHttp(`${BASE}/api/health`, child);
    expect(health.status).toBe(503);
    expect(await health.json()).toEqual({ status: "error" });
    // Sin migraciones aplicadas, las rutas normales no se habilitan.
    const home = await fetch(`${BASE}/`);
    expect(home.status).toBe(503);
  } finally {
    if (child.pid && child.exitCode === null) process.kill(-child.pid, "SIGTERM");
    await new Promise((r) => setTimeout(r, 1_000));
  }
}

test.describe("Requirement: Arranque de la aplicación (producción)", () => {
  test("Scenario: Base de datos inaccesible", async ({}, testInfo) => {
    test.skip(testInfo.project.name !== "desktop-1366", "un solo arranque basta");
    await expectDegraded(startServer("file:/dev/null/fauna-review.db"));
  });

  // Revisión 2, ítem 1: la base acepta consultas (SELECT 1 funciona) pero la migración falla
  // (Prisma P3009: migración fallida registrada). La salud tampoco puede decir "ok".
  test("Scenario: Base de datos inaccesible (migración fallida)", async ({}, testInfo) => {
    test.skip(testInfo.project.name !== "desktop-1366", "un solo arranque basta");
    const dir = "tests/.tmp/startup";
    const file = `${dir}/migracion-fallida.db`;
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });
    const db = new DatabaseSync(file);
    db.exec(`CREATE TABLE _prisma_migrations (
      id TEXT PRIMARY KEY NOT NULL, checksum TEXT NOT NULL, finished_at DATETIME,
      migration_name TEXT NOT NULL, logs TEXT, rolled_back_at DATETIME,
      started_at DATETIME NOT NULL DEFAULT current_timestamp,
      applied_steps_count INTEGER UNSIGNED NOT NULL DEFAULT 0)`);
    db.prepare("INSERT INTO _prisma_migrations (id, checksum, migration_name, logs) VALUES (?, ?, ?, ?)").run(
      "falla",
      "0",
      "20261217000000_falla",
      "error simulado",
    );
    db.close();
    await expectDegraded(startServer(`file:./${file}`));
  });
});
