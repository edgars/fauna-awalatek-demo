import { describe, expect, it } from "vitest";
import { createMemoryRoute, ctx } from "../helpers/memory-route";

const BASE = "http://localhost:3000/api/test_items";

function json(method: string, url: string, body: unknown, headers: Record<string, string> = {}) {
  return new Request(url, {
    method,
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
}

describe("Requirement: Errores de la API web", () => {
  it("Scenario: Cuerpo inválido", async () => {
    const route = createMemoryRoute();
    const response = await route.collection.POST(json("POST", BASE, { name: "" }));
    expect(response.status).toBe(400);
    const body = await response.json();
    expect(Object.keys(body)).toEqual(["name"]);
    expect(body.name).toEqual([expect.any(String)]);
    expect(body.name[0].length).toBeGreaterThan(0);
  });

  it("error sin campo en non_field_errors (JSON mal formado)", async () => {
    const route = createMemoryRoute();
    const request = new Request(BASE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{",
    });
    const response = await route.collection.POST(request);
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ non_field_errors: ["JSON mal formado."] });
  });

  it("registro inexistente → 404 {detail: 'No encontrado.'}", async () => {
    const route = createMemoryRoute();
    const response = await route.member.GET(new Request(`${BASE}/99`), ctx({ id: "99" }));
    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ detail: "No encontrado." });
  });
});

describe("Requirement: Convenciones de la API web", () => {
  it("Scenario: Tamaño de página fuera de rango", async () => {
    const route = createMemoryRoute();
    const response = await route.collection.GET(new Request(`${BASE}?size=500`));
    expect(response.status).toBe(400);
    const body = await response.json();
    expect(Object.keys(body)).toEqual(["size"]);
    expect(body.size).toEqual([expect.any(String)]);
  });

  it("lista paginada con size por defecto 100", async () => {
    const seed = Array.from({ length: 105 }, (_, i) => ({ id: i + 1, name: `Item ${i + 1}`, description: "" }));
    const route = createMemoryRoute(seed);
    const first = await (await route.collection.GET(new Request(BASE))).json();
    expect(first).toMatchObject({ total: 105, page: 1, size: 100 });
    expect(first.items).toHaveLength(100);
    const second = await (await route.collection.GET(new Request(`${BASE}?page=2`))).json();
    expect(second.items).toHaveLength(5);
    const invalid = await route.collection.GET(new Request(`${BASE}?page=0`));
    expect(invalid.status).toBe(400);
    expect(Object.keys(await invalid.json())).toEqual(["page"]);
  });

  it("Scenario: Edición parcial", async () => {
    const route = createMemoryRoute([{ id: 1, name: "Viejo", description: "Se conserva" }]);
    const response = await route.member.PATCH(json("PATCH", `${BASE}/1`, { name: "Nuevo" }), ctx({ id: "1" }));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ id: 1, name: "Nuevo", description: "Se conserva" });
    expect(route.store.get(1)).toEqual({ id: 1, name: "Nuevo", description: "Se conserva" });
  });

  it("PATCH rechaza claves desconocidas", async () => {
    const route = createMemoryRoute([{ id: 1, name: "Viejo", description: "" }]);
    const response = await route.member.PATCH(json("PATCH", `${BASE}/1`, { color: "rojo" }), ctx({ id: "1" }));
    expect(response.status).toBe(400);
    expect(Object.keys(await response.json())).toEqual(["color"]);
  });
});

describe("Requirement: Guarda de escritura", () => {
  it("Scenario: Origen ajeno", async () => {
    process.env.APP_BASE_URL = "http://localhost:3000";
    const route = createMemoryRoute();
    const response = await route.collection.POST(
      json("POST", BASE, { name: "X" }, { Origin: "https://otro.example" }),
    );
    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ detail: "Origen no permitido." });
    expect(route.runs()).toBe(0);
    expect(route.store.size).toBe(0);
  });

  it("mismo origen pasa la guarda", async () => {
    process.env.APP_BASE_URL = "http://localhost:3000";
    const route = createMemoryRoute();
    const response = await route.collection.POST(
      json("POST", BASE, { name: "X" }, { Origin: "http://localhost:3000" }),
    );
    expect(response.status).toBe(201);
  });

  it("Scenario: Formulario HTML simple", async () => {
    const route = createMemoryRoute();
    const request = new Request(BASE, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: "name=X",
    });
    const response = await route.collection.POST(request);
    expect(response.status).toBe(415);
    expect(await response.json()).toEqual({ detail: "Tipo de contenido no soportado." });
    expect(route.runs()).toBe(0);
  });
});
