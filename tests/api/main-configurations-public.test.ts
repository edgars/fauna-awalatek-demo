import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { getDb } from "@/lib/db";
import { createTestDb, type TestDb } from "../helpers/db";
import { jsonRequest, seedConfigurations } from "../helpers/main-configurations";
import * as list from "@/app/api/main/configurations/route";
import * as detail from "@/app/api/main/configurations/[id]/route";

const ctx = (id: string) => ({ params: Promise.resolve({ id }) });

let db: TestDb;
beforeEach(() => {
  db = createTestDb();
});
afterEach(async () => {
  await db.cleanup();
});

describe("Requirement: API pública de configuraciones del app móvil", () => {
  it("Scenario: Leer la lista sin login", async () => {
    await seedConfigurations([
      { id: 1, key: "PROXIMITY_DISTANCE", value: "50" },
      { id: 2, key: "ONLY_EMERGENCIES_WITHIN_ZONE", value: "OFF" },
    ]);
    const response = await list.GET(new Request("http://localhost:3000/api/main/configurations"));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([
      { key: "PROXIMITY_DISTANCE", value: "50" },
      { key: "ONLY_EMERGENCIES_WITHIN_ZONE", value: "OFF" },
    ]);
  });

  it("detalle existente devuelve {key,value}", async () => {
    await seedConfigurations([{ id: 7, key: "PROXIMITY_DISTANCE", value: "50" }]);
    const response = await detail.GET(jsonRequest("GET", "/api/main/configurations/7"), ctx("7"));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ key: "PROXIMITY_DISTANCE", value: "50" });
  });

  it("Scenario: Detalle inexistente", async () => {
    const response = await detail.GET(jsonRequest("GET", "/api/main/configurations/abc"), ctx("abc"));
    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ detail: "No encontrado." });
    const missing = await detail.GET(jsonRequest("GET", "/api/main/configurations/999"), ctx("999"));
    expect(missing.status).toBe(404);
    expect(await missing.json()).toEqual({ detail: "No encontrado." });
  });

  it("Scenario: Escritura rechazada", async () => {
    const response = await list.POST(
      jsonRequest("POST", "/api/main/configurations", { key: "PROXIMITY_DISTANCE", value: "5000" }),
    );
    expect(response.status).toBe(405);
    const del = await detail.DELETE(jsonRequest("DELETE", "/api/main/configurations/1"), ctx("1"));
    expect(del.status).toBe(405);
    expect(await getDb().mainConfiguration.count()).toBe(0);
  });
});
