import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { getDb } from "@/lib/db";
import { createTestDb, type TestDb } from "./db";
import { createSessionCookie } from "./staff-session";

// Entorno de las pruebas de API de la 003: sqlite descartable con las migraciones, MEDIA_ROOT
// temporal y, cuando la 035 ya creó sus tablas, una sesión real de personal que las peticiones
// de abajo envían por defecto (las rutas de pantalla exigen personal, D-06).
export type EmergencyEnv = TestDb & { media: string; cleanupAll: () => Promise<void> };

let staffCookie: string | null = null;

export async function createEmergencyEnv(): Promise<EmergencyEnv> {
  const db = createTestDb();
  const media = mkdtempSync(path.join(tmpdir(), "fauna-media-"));
  process.env.MEDIA_ROOT = media;
  process.env.APP_BASE_URL = "http://localhost:3000";
  staffCookie = await createSessionCookie(getDb(), "staff");
  return {
    ...db,
    media,
    cleanupAll: async () => {
      staffCookie = null;
      await db.cleanup();
      rmSync(media, { recursive: true, force: true });
      delete process.env.MEDIA_ROOT;
    },
  };
}

export const BASE = "http://localhost:3000/api/main_emergencytypes";

/** `undefined` = sesión de personal del entorno (si existe); `null` = sin sesión; texto = esa cookie. */
export type As = string | null | undefined;

function headers(as: As, extra: Record<string, string> = {}): Record<string, string> {
  const cookie = as === undefined ? staffCookie : as;
  return cookie ? { ...extra, Cookie: cookie } : extra;
}

export function get(url: string, as?: As): Request {
  return new Request(url, { headers: headers(as) });
}

export function del(url: string, as?: As): Request {
  return new Request(url, { method: "DELETE", headers: headers(as) });
}

export function multipart(method: string, url: string, entries: Record<string, string | File>, as?: As): Request {
  const form = new FormData();
  for (const [key, value] of Object.entries(entries)) form.append(key, value);
  return new Request(url, { method, body: form, headers: headers(as) });
}

export function json(method: string, url: string, body: unknown, as?: As): Request {
  return new Request(url, {
    method,
    headers: headers(as, { "Content-Type": "application/json" }),
    body: JSON.stringify(body),
  });
}

export function ctx<P>(params: P) {
  return { params: Promise.resolve(params) };
}
