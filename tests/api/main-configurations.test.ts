import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getDb } from "@/lib/db";
import { createTestDb, type TestDb } from "../helpers/db";
import { jsonRequest, seedConfigurations } from "../helpers/main-configurations";
import * as collection from "@/app/api/main_configurations/route";
import * as member from "@/app/api/main_configurations/[id]/route";

// Camino autorizado: simula un administrador verificado (la guarda real niega todo hasta la 035,
// D-002-05; ver tests/api/main-configurations-access.test.ts).
vi.mock("@/lib/api/admin-guard", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/api/admin-guard")>()),
  hasAdminAccess: async () => true,
  assertAdminApi: vi.fn(async () => undefined),
}));

const ctx = (id: string) => ({ params: Promise.resolve({ id }) });

let db: TestDb;
beforeEach(() => {
  db = createTestDb();
});
afterEach(async () => {
  const guard = await import("@/lib/api/admin-guard");
  vi.mocked(guard.assertAdminApi).mockReset();
  vi.mocked(guard.assertAdminApi).mockResolvedValue(undefined);
  await db.cleanup();
});

const rows = () => getDb().mainConfiguration.findMany({ orderBy: { id: "asc" } });

describe("Requirement: Listar configuraciones", () => {
  it("Scenario: Lista paginada por la API", async () => {
    await seedConfigurations(Array.from({ length: 101 }, (_, i) => ({ id: i + 1, key: `K${i + 1}`, value: "v" })));
    const response = await collection.GET(jsonRequest("GET", "/api/main_configurations?page=2"));
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body).toMatchObject({ total: 101, page: 2, size: 100 });
    expect(body.items).toEqual([{ id: 1, key: "K1", value: "v" }]);
  });

  it("orden id descendente en la primera página", async () => {
    await seedConfigurations([
      { id: 1, key: "PROXIMITY_DISTANCE", value: "50" },
      { id: 2, key: "ONLY_EMERGENCIES_WITHIN_ZONE", value: "ON" },
    ]);
    const body = await (await collection.GET(jsonRequest("GET", "/api/main_configurations"))).json();
    expect(body.items.map((i: { id: number }) => i.id)).toEqual([2, 1]);
  });
});

describe("Requirement: Crear configuración", () => {
  it("crea y responde 201 con {id,key,value}", async () => {
    const response = await collection.POST(
      jsonRequest("POST", "/api/main_configurations", { key: " PROXIMITY_DISTANCE ", value: "50" }),
    );
    expect(response.status).toBe(201);
    const body = await response.json();
    expect(body).toEqual({ id: expect.any(Number), key: "PROXIMITY_DISTANCE", value: "50" });
    expect(await rows()).toEqual([body]);
  });

  it("Scenario: Clave repetida aceptada", async () => {
    await seedConfigurations([{ key: "PROXIMITY_DISTANCE", value: "50" }]);
    const response = await collection.POST(
      jsonRequest("POST", "/api/main_configurations", { key: "PROXIMITY_DISTANCE", value: "200" }),
    );
    expect(response.status).toBe(201);
    expect(await getDb().mainConfiguration.count({ where: { key: "PROXIMITY_DISTANCE" } })).toBe(2);
  });
});

describe("Requirement: Editar configuración", () => {
  it("Scenario: Registro inexistente", async () => {
    const response = await member.GET(jsonRequest("GET", "/api/main_configurations/999"), ctx("999"));
    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ detail: "No encontrado." });
  });

  it("GET /:id devuelve el registro; id no numérico → 404", async () => {
    await seedConfigurations([{ id: 4, key: "PROXIMITY_DISTANCE", value: "50" }]);
    const ok = await member.GET(jsonRequest("GET", "/api/main_configurations/4"), ctx("4"));
    expect(await ok.json()).toEqual({ id: 4, key: "PROXIMITY_DISTANCE", value: "50" });
    const bad = await member.GET(jsonRequest("GET", "/api/main_configurations/abc"), ctx("abc"));
    expect(bad.status).toBe(404);
  });

  it("PATCH cambia solo lo enviado", async () => {
    await seedConfigurations([{ id: 1, key: "PROXIMITY_DISTANCE", value: "50" }]);
    const response = await member.PATCH(jsonRequest("PATCH", "/api/main_configurations/1", { value: "80" }), ctx("1"));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ id: 1, key: "PROXIMITY_DISTANCE", value: "80" });
    const invalid = await member.PATCH(jsonRequest("PATCH", "/api/main_configurations/1", { key: "" }), ctx("1"));
    expect(invalid.status).toBe(400);
    expect(Object.keys(await invalid.json())).toEqual(["key"]);
    const missing = await member.PATCH(jsonRequest("PATCH", "/api/main_configurations/9", { value: "1" }), ctx("9"));
    expect(missing.status).toBe(404);
    expect(await rows()).toEqual([{ id: 1, key: "PROXIMITY_DISTANCE", value: "80" }]);
  });
});

describe("Requirement: Eliminar configuración", () => {
  it("DELETE responde 204 y borra; inexistente → 404", async () => {
    await seedConfigurations([{ id: 1, key: "PROXIMITY_DISTANCE", value: "50" }]);
    const response = await member.DELETE(jsonRequest("DELETE", "/api/main_configurations/1"), ctx("1"));
    expect(response.status).toBe(204);
    expect(await rows()).toEqual([]);
    const again = await member.DELETE(jsonRequest("DELETE", "/api/main_configurations/1"), ctx("1"));
    expect(again.status).toBe(404);
  });
});

describe("Requirement: Validación de configuración", () => {
  it("Scenario: Guardar sin un campo obligatorio", async () => {
    const response = await collection.POST(jsonRequest("POST", "/api/main_configurations", { key: "", value: "50" }));
    expect(response.status).toBe(400);
    const body = await response.json();
    expect(Object.keys(body)).toEqual(["key"]);
    expect(body.key[0].length).toBeGreaterThan(0);
    const missing = await collection.POST(jsonRequest("POST", "/api/main_configurations", { value: "50" }));
    expect(missing.status).toBe(400);
    expect(Object.keys(await missing.json())).toEqual(["key"]);
    expect(await rows()).toEqual([]);
  });

  it("Scenario: Valor demasiado largo", async () => {
    const response = await collection.POST(
      jsonRequest("POST", "/api/main_configurations", { key: "K", value: "x".repeat(201) }),
    );
    expect(response.status).toBe(400);
    const body = await response.json();
    expect(Object.keys(body)).toEqual(["value"]);
    expect(body.value[0].length).toBeGreaterThan(0);
    expect(await rows()).toEqual([]);
    const limit = await collection.POST(jsonRequest("POST", "/api/main_configurations", { key: "K", value: "x".repeat(200) }));
    expect(limit.status).toBe(201);
  });
});

describe("Requirement: Acceso de administración a la API de pantalla", () => {
  it("Scenario: Todas las rutas pasan por el punto de acceso", async () => {
    const guard = await import("@/lib/api/admin-guard");
    const { ApiError } = await import("@/lib/api/errors");
    const spy = vi.mocked(guard.assertAdminApi);
    spy.mockClear();
    spy.mockRejectedValue(new ApiError(403, { detail: "Prohibido." }));
    await seedConfigurations([{ id: 1, key: "PROXIMITY_DISTANCE", value: "50" }]);
    const responses = await Promise.all([
      collection.GET(jsonRequest("GET", "/api/main_configurations")),
      collection.POST(jsonRequest("POST", "/api/main_configurations", { key: "A", value: "B" })),
      member.GET(jsonRequest("GET", "/api/main_configurations/1"), ctx("1")),
      member.PATCH(jsonRequest("PATCH", "/api/main_configurations/1", { value: "80" }), ctx("1")),
      member.DELETE(jsonRequest("DELETE", "/api/main_configurations/1"), ctx("1")),
    ]);
    expect(responses.map((r) => r.status)).toEqual([403, 403, 403, 403, 403]);
    expect(spy).toHaveBeenCalledTimes(5);
    expect(await rows()).toEqual([{ id: 1, key: "PROXIMITY_DISTANCE", value: "50" }]);
  });

  it("Scenario: Método no permitido", async () => {
    await seedConfigurations([{ id: 1, key: "PROXIMITY_DISTANCE", value: "50" }]);
    const response = await member.PUT(jsonRequest("PUT", "/api/main_configurations/1", { key: "X", value: "Y" }), ctx("1"));
    expect(response.status).toBe(405);
    const collectionPut = await collection.PUT(jsonRequest("PUT", "/api/main_configurations", {}), ctx(""));
    expect(collectionPut.status).toBe(405);
    expect(await rows()).toEqual([{ id: 1, key: "PROXIMITY_DISTANCE", value: "50" }]);
  });
});
