import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import * as publicList from "@/app/api/main/emergencies/route";
import * as publicDetail from "@/app/api/main/emergencies/[id]/route";
import * as mediaRoute from "@/app/media/[...path]/route";
import { getDb } from "@/lib/db";
import { PNG_BYTES } from "../helpers/images";
import { createEmergencyEnv, ctx, type EmergencyEnv } from "../helpers/emergency-types";

const PUBLIC = "http://localhost:3000/api/main/emergencies/";
let env: EmergencyEnv;

beforeEach(async () => {
  env = await createEmergencyEnv();
});

afterEach(async () => {
  await env.cleanupAll();
});

async function seed() {
  const db = getDb();
  await db.emergencyType.create({
    data: { id: 3, name: "Fauna atropellada", icon: "emergencies/3/fauna.png", market: "emergencies/3/pin.png", area1: 1 },
  });
  await db.emergencyType.create({
    data: { id: 7, name: "Derrame de crudo", icon: "emergencies/7/derrame.png", market: "emergencies/7/pin.png" },
  });
}

describe("Requirement: API pública de tipos de emergencia", () => {
  it("Scenario: Lista pública", async () => {
    await seed();
    const response = await publicList.GET(new Request(PUBLIC));
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(Array.isArray(body)).toBe(true);
    expect(body.map((i: { id: number }) => i.id)).toEqual([3, 7]);
    const item = body.find((i: { id: number }) => i.id === 7);
    expect(item).toEqual({
      id: 7,
      name: "Derrame de crudo",
      icon: "http://localhost:3000/media/emergencies/7/derrame.png",
      market: "http://localhost:3000/media/emergencies/7/pin.png",
      area_1: 0,
      area_2: 0,
      area_3: 0,
    });
    for (const key of ["marker_color", "marker_url", "default_marker_url"]) expect(item).not.toHaveProperty(key);
    const detail = await publicDetail.GET(new Request(`${PUBLIC}7/`), ctx({ id: "7" }));
    expect(await detail.json()).toEqual(item);
  });

  it("Scenario: Detalle inexistente", async () => {
    const response = await publicDetail.GET(new Request(`${PUBLIC}999/`), ctx({ id: "999" }));
    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ detail: "No encontrado." });
  });

  it("Scenario: Escritura en la API pública", async () => {
    const request = new Request(PUBLIC, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
    const response = await publicList.POST(request);
    expect(response.status).toBe(405);
    for (const method of ["PUT", "PATCH", "DELETE"] as const) {
      const r = await publicDetail[method](new Request(`${PUBLIC}7/`, { method }), ctx({ id: "7" }));
      expect(r.status).toBe(405);
    }
    expect(await getDb().emergencyType.count()).toBe(0);
  });
});

describe("Requirement: Archivos de icono y marcador (ruta /media)", () => {
  it("Scenario: Servir un archivo subido", async () => {
    mkdirSync(path.join(env.media, "emergencies/7"), { recursive: true });
    writeFileSync(path.join(env.media, "emergencies/7/derrame.png"), PNG_BYTES);
    const response = await mediaRoute.GET(
      new Request("http://localhost:3000/media/emergencies/7/derrame.png"),
      ctx({ path: ["emergencies", "7", "derrame.png"] }),
    );
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("image/png");
    expect(response.headers.get("x-content-type-options")).toBe("nosniff");
    expect(Buffer.from(await response.arrayBuffer()).equals(PNG_BYTES)).toBe(true);
  });

  it("Scenario: Ruta fuera de la carpeta", async () => {
    writeFileSync(path.join(env.dir, ".env"), "SECRET=1");
    for (const segments of [["..%2F..%2F.env"], ["../../.env"], ["..", ".env"], ["emergencies", "..", "..", ".env"]]) {
      const response = await mediaRoute.GET(new Request("http://localhost:3000/media/x"), ctx({ path: segments }));
      expect(response.status).toBe(404);
      expect(await response.json()).toEqual({ detail: "No encontrado." });
    }
    const missing = await mediaRoute.GET(new Request("http://localhost:3000/media/x"), ctx({ path: ["no.png"] }));
    expect(missing.status).toBe(404);
  });
});
