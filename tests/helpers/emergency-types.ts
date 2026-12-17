import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { createTestDb, type TestDb } from "./db";

// Entorno de las pruebas de API de la 003: sqlite descartable con las migraciones y MEDIA_ROOT temporal.
export type EmergencyEnv = TestDb & { media: string; cleanupAll: () => Promise<void> };

export function createEmergencyEnv(): EmergencyEnv {
  const db = createTestDb();
  const media = mkdtempSync(path.join(tmpdir(), "fauna-media-"));
  process.env.MEDIA_ROOT = media;
  process.env.APP_BASE_URL = "http://localhost:3000";
  return {
    ...db,
    media,
    cleanupAll: async () => {
      await db.cleanup();
      rmSync(media, { recursive: true, force: true });
      delete process.env.MEDIA_ROOT;
    },
  };
}

export const BASE = "http://localhost:3000/api/main_emergencytypes";

export function multipart(method: string, url: string, entries: Record<string, string | File>): Request {
  const form = new FormData();
  for (const [key, value] of Object.entries(entries)) form.append(key, value);
  return new Request(url, { method, body: form });
}

export function json(method: string, url: string, body: unknown): Request {
  return new Request(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
}

export function ctx<P>(params: P) {
  return { params: Promise.resolve(params) };
}
