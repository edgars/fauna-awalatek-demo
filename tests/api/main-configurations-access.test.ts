import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { getDb } from "@/lib/db";
import { hasAdminAccess } from "@/lib/api/admin-guard";
import { createTestDb, type TestDb } from "../helpers/db";
import { jsonRequest, seedConfigurations } from "../helpers/main-configurations";
import * as collection from "@/app/api/main_configurations/route";
import * as member from "@/app/api/main_configurations/[id]/route";
import * as publicList from "@/app/api/main/configurations/route";
import * as publicDetail from "@/app/api/main/configurations/[id]/route";

// D-002-05 (revisión 1, ítem 1): con la guarda real, sin verificación de identidad, la API de
// administración niega y la API pública sigue abierta.
const ctx = (id: string) => ({ params: Promise.resolve({ id }) });
const DENIED = { detail: "Las credenciales de autenticación no se proveyeron." };

let db: TestDb;
beforeEach(() => {
  db = createTestDb();
});
afterEach(async () => {
  await db.cleanup();
});

const rows = () => getDb().mainConfiguration.findMany({ orderBy: { id: "asc" } });

describe("Requirement: Acceso de administración a la API de pantalla", () => {
  it("D-002-05: sin identidad verificada las cinco rutas responden 401 y nada cambia", async () => {
    await seedConfigurations([{ id: 1, key: "PROXIMITY_DISTANCE", value: "50" }]);
    const responses = await Promise.all([
      collection.GET(jsonRequest("GET", "/api/main_configurations")),
      collection.POST(jsonRequest("POST", "/api/main_configurations", { key: "PROXIMITY_DISTANCE", value: "5000" })),
      member.GET(jsonRequest("GET", "/api/main_configurations/1"), ctx("1")),
      member.PATCH(jsonRequest("PATCH", "/api/main_configurations/1", { value: "5000" }), ctx("1")),
      member.DELETE(jsonRequest("DELETE", "/api/main_configurations/1"), ctx("1")),
    ]);
    expect(responses.map((r) => r.status)).toEqual([401, 401, 401, 401, 401]);
    for (const response of responses) expect(await response.json()).toEqual(DENIED);
    expect(await rows()).toEqual([{ id: 1, key: "PROXIMITY_DISTANCE", value: "50" }]);
  });

  it("D-002-05: las pantallas no tienen acceso sin identidad verificada", async () => {
    expect(await hasAdminAccess()).toBe(false);
  });

  it("D-002-05: la API pública sigue sin login", async () => {
    await seedConfigurations([{ id: 1, key: "PROXIMITY_DISTANCE", value: "50" }]);
    const list = await publicList.GET(new Request("http://localhost:3000/api/main/configurations"));
    expect(list.status).toBe(200);
    expect(await list.json()).toEqual([{ key: "PROXIMITY_DISTANCE", value: "50" }]);
    const detail = await publicDetail.GET(jsonRequest("GET", "/api/main/configurations/1"), ctx("1"));
    expect(detail.status).toBe(200);
  });
});
