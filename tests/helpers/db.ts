import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { disconnectDb } from "@/lib/db";

const ROOT = path.resolve(__dirname, "../..");

export type TestDb = { url: string; file: string; dir: string; cleanup: () => Promise<void> };

/**
 * sqlite descartable por prueba: carpeta temporal nueva, `DATABASE_URL` apuntando a ella y
 * `prisma migrate deploy` aplicado (crea el archivo).
 */
export function createTestDb({ migrate = true }: { migrate?: boolean } = {}): TestDb {
  const dir = mkdtempSync(path.join(tmpdir(), "fauna-test-"));
  const file = path.join(dir, "test.db");
  const url = `file:${file}`;
  process.env.DATABASE_URL = url;
  if (migrate) applyMigrations(url);
  return {
    url,
    file,
    dir,
    cleanup: async () => {
      await disconnectDb();
      rmSync(dir, { recursive: true, force: true });
    },
  };
}

/** `prisma migrate deploy` contra la URL dada (lo mismo que hace `npm run start`). */
export function applyMigrations(url: string): void {
  execFileSync(path.join(ROOT, "node_modules/.bin/prisma"), ["migrate", "deploy"], {
    cwd: ROOT,
    env: { ...process.env, DATABASE_URL: url, PRISMA_HIDE_UPDATE_MESSAGE: "1" },
    stdio: "pipe",
  });
}
