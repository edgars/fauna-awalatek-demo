import { existsSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { applyMigrations, createTestDb, type TestDb } from "../helpers/db";
import { disconnectDb } from "@/lib/db";

vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  connection: async () => undefined,
}));

const { GET } = await import("@/app/api/health/route");

describe("Requirement: Arranque de la aplicación", () => {
  let db: TestDb | undefined;
  afterEach(async () => {
    await db?.cleanup();
    db = undefined;
    await disconnectDb();
  });

  it("Scenario: Arrancar con la base vacía", async () => {
    db = createTestDb({ migrate: false });
    expect(existsSync(db.file)).toBe(false);
    // `npm run start` aplica `prisma migrate deploy` antes de servir: crea el archivo sqlite.
    applyMigrations(db.url);
    expect(existsSync(db.file)).toBe(true);
    const response = await GET();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: "ok" });
  });

  it("Scenario: Base de datos inaccesible", async () => {
    process.env.DATABASE_URL = "file:/ruta/que/no/existe/fauna.db";
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const response = await GET();
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ status: "error" });
  });
});
