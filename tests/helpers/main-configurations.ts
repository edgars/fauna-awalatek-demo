import { getDb } from "@/lib/db";
import * as collection from "@/app/api/main_configurations/route";
import * as member from "@/app/api/main_configurations/[id]/route";

export const BASE = "http://localhost:3000";

type Handler = (request: Request, context: { params: Promise<{ id: string }> }) => Promise<Response>;

/** Inserta filas con `id` explícito (o autoincremental). */
export async function seedConfigurations(rows: Array<{ id?: number; key: string; value: string }>) {
  const db = getDb();
  for (const row of rows) await db.mainConfiguration.create({ data: row });
}

export function jsonRequest(method: string, url: string, body?: unknown) {
  return new Request(url.startsWith("http") ? url : `${BASE}${url}`, {
    method,
    headers: body === undefined ? {} : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

/**
 * `fetch` de las pantallas despachado a las rutas reales de `/api/main_configurations` (sin
 * simular el servicio): la prueba de componente pasa por la API y la base descartable.
 */
export const routeFetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
  const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url, BASE);
  const request = new Request(url, { ...init, signal: undefined });
  const method = request.method as "GET" | "POST" | "PATCH" | "DELETE" | "PUT";
  const match = url.pathname.match(/^\/api\/main_configurations(?:\/([^/]+))?$/);
  if (!match) return Response.json({ detail: "No encontrado." }, { status: 404 });
  const id = match[1];
  const routes = (id ? member : collection) as unknown as Record<string, Handler>;
  return routes[method](request, { params: Promise.resolve({ id: id ?? "" }) });
};
