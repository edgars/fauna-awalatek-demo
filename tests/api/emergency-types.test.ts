import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import * as collection from "@/app/api/main_emergencytypes/route";
import * as member from "@/app/api/main_emergencytypes/[id]/route";
import { getDb } from "@/lib/db";
import { bigPng, file, HTML_BYTES, PNG_BYTES } from "../helpers/images";
import { BASE, createEmergencyEnv, ctx, json, multipart, type EmergencyEnv } from "../helpers/emergency-types";

let env: EmergencyEnv;

beforeEach(() => {
  env = createEmergencyEnv();
});

afterEach(async () => {
  await env.cleanupAll();
});

const validEntries = (over: Record<string, string | File> = {}) => ({
  name: "Derrame de crudo",
  icon: file(PNG_BYTES, "derrame.png"),
  market: file(PNG_BYTES, "pin.png"),
  area1: "0",
  area2: "0",
  area3: "0",
  ...over,
});

async function create(over: Record<string, string | File> = {}) {
  const response = await collection.POST(multipart("POST", BASE, validEntries(over)));
  expect(response.status).toBe(201);
  return response.json();
}

const count = () => getDb().emergencyType.count();

describe("Requirement: Modelo de tipo de emergencia", () => {
  it("Scenario: Valores por defecto", async () => {
    const created = await create();
    const row = await getDb().emergencyType.findUniqueOrThrow({ where: { id: created.id } });
    expect(row.markerColor).toBe("red");
    expect([row.area1, row.area2, row.area3]).toEqual([0, 0, 0]);
    // La columna de la base también tiene el valor por defecto del legado.
    const direct = await getDb().emergencyType.create({ data: { name: "X", icon: "a.png", market: "b.png" } });
    expect(direct).toMatchObject({ markerColor: "red", area1: 0, area2: 0, area3: 0 });
  });

  it("Scenario: Color fuera de la lista", async () => {
    const response = await collection.POST(multipart("POST", BASE, validEntries({ markerColor: "black" })));
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      markerColor: ["Escoja una opción válida. black no es una de las opciones disponibles."],
    });
    expect(await count()).toBe(0);
    expect(readdirSync(env.media)).toEqual([]);
  });
});

describe("Requirement: Alta de tipo de emergencia", () => {
  it("Scenario: Guardar un tipo válido", async () => {
    const created = await create();
    expect(created.icon).toBe(`emergencies/${created.id}/derrame.png`);
    expect(created.market).toBe(`emergencies/${created.id}/pin.png`);
    expect(created.iconUrl).toBe(`/media/emergencies/${created.id}/derrame.png`);
    expect(existsSync(path.join(env.media, created.icon))).toBe(true);
    expect(existsSync(path.join(env.media, created.market))).toBe(true);
    const list = await (await collection.GET(new Request(BASE))).json();
    expect(list.items.map((i: { name: string }) => i.name)).toEqual(["Derrame de crudo"]);
  });

  it("Scenario: Guardar sin un campo obligatorio", async () => {
    const response = await collection.POST(multipart("POST", BASE, validEntries({ name: "", icon: "" })));
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      name: ["Este campo es obligatorio."],
      icon: ["Este campo es obligatorio."],
    });
    expect(await count()).toBe(0);
  });

  it("campos ausentes y áreas vacías → obligatorio; nombre largo y área no entera", async () => {
    const missing = await collection.POST(multipart("POST", BASE, { area1: "", area2: "x", area3: "2147483648" }));
    expect(missing.status).toBe(400);
    expect(await missing.json()).toEqual({
      name: ["Este campo es obligatorio."],
      area1: ["Este campo es obligatorio."],
      area2: ["Introduzca un número entero."],
      area3: ["Asegúrese de que este valor es menor o igual a 2147483647."],
      icon: ["Este campo es obligatorio."],
      market: ["Este campo es obligatorio."],
    });
    const long = await collection.POST(multipart("POST", BASE, validEntries({ name: "a".repeat(201) })));
    expect(await long.json()).toEqual({
      name: ["Asegúrese de que este valor tenga como máximo 200 caracteres (tiene 201)."],
    });
    expect(await count()).toBe(0);
  });

  it("si la escritura falla se revierte la fila y se borran los archivos (A-003-04)", async () => {
    // Un campo desconocido no llega a la transacción; forzamos el fallo con un MEDIA_ROOT que es un archivo.
    const bad = path.join(env.dir, "test.db");
    process.env.MEDIA_ROOT = bad;
    const response = await collection.POST(multipart("POST", BASE, validEntries()));
    expect(response.status).toBe(500);
    expect(await count()).toBe(0);
  });
});

describe("Requirement: Archivos de icono y marcador", () => {
  it("Scenario: Archivo que no es imagen", async () => {
    const response = await collection.POST(
      multipart("POST", BASE, validEntries({ icon: file(HTML_BYTES, "icono.png", "image/png") })),
    );
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ icon: ["Suba una imagen PNG, JPEG, GIF o WEBP."] });
    expect(await count()).toBe(0);
    expect(readdirSync(env.media)).toEqual([]);
  });

  it("Scenario: Archivo demasiado grande", async () => {
    const response = await collection.POST(
      multipart("POST", BASE, validEntries({ market: bigPng(6 * 1024 * 1024) })),
    );
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ market: ["El archivo supera el máximo de 5 MB."] });
    expect(await count()).toBe(0);
  });

  it("no sobrescribe un archivo con el mismo nombre", async () => {
    const created = await create();
    const response = await member.PATCH(
      multipart("PATCH", `${BASE}/${created.id}`, { icon: file(PNG_BYTES, "derrame.png") }),
      ctx({ id: String(created.id) }),
    );
    const updated = await response.json();
    expect(updated.icon).toMatch(new RegExp(`^emergencies/${created.id}/derrame_[A-Za-z0-9]{7}\\.png$`));
    expect(readdirSync(path.join(env.media, `emergencies/${created.id}`))).toHaveLength(3);
  });
});

describe("Requirement: Edición de tipo de emergencia", () => {
  it("Scenario: Modificar un tipo", async () => {
    const created = await create();
    const response = await member.PATCH(
      json("PATCH", `${BASE}/${created.id}`, { markerColor: "orange" }),
      ctx({ id: String(created.id) }),
    );
    expect(response.status).toBe(200);
    const row = await getDb().emergencyType.findUniqueOrThrow({ where: { id: created.id } });
    expect(row).toEqual({ ...row, markerColor: "orange", icon: created.icon, market: created.market, area1: 0, area2: 0, area3: 0 });
  });

  it("Scenario: Reemplazar el icono", async () => {
    const created = await create();
    const response = await member.PATCH(
      multipart("PATCH", `${BASE}/${created.id}`, { icon: file(PNG_BYTES, "nuevo.png") }),
      ctx({ id: String(created.id) }),
    );
    expect(response.status).toBe(200);
    const updated = await response.json();
    expect(updated.icon).toBe(`emergencies/${created.id}/nuevo.png`);
    expect(updated.market).toBe(created.market);
    expect(existsSync(path.join(env.media, created.icon))).toBe(true);
    expect(existsSync(path.join(env.media, updated.icon))).toBe(true);
  });

  it("imagen enviada vacía → 400 obligatorio; nada cambia", async () => {
    const created = await create();
    const response = await member.PATCH(
      multipart("PATCH", `${BASE}/${created.id}`, { icon: "", name: "Otro" }),
      ctx({ id: String(created.id) }),
    );
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ icon: ["Este campo es obligatorio."] });
    const row = await getDb().emergencyType.findUniqueOrThrow({ where: { id: created.id } });
    expect(row.name).toBe("Derrame de crudo");
    const jsonEmpty = await member.PATCH(json("PATCH", `${BASE}/${created.id}`, { market: null }), ctx({ id: String(created.id) }));
    expect(await jsonEmpty.json()).toEqual({ market: ["Este campo es obligatorio."] });
  });

  it("PATCH rechaza claves desconocidas y valida lo enviado", async () => {
    const created = await create();
    const unknown = await member.PATCH(json("PATCH", `${BASE}/${created.id}`, { marker_color: "blue" }), ctx({ id: String(created.id) }));
    expect(unknown.status).toBe(400);
    expect(await unknown.json()).toEqual({ marker_color: ["Campo no permitido."] });
    const invalid = await member.PATCH(json("PATCH", `${BASE}/${created.id}`, { name: "" }), ctx({ id: String(created.id) }));
    expect(await invalid.json()).toEqual({ name: ["Este campo es obligatorio."] });
  });
});

describe("Requirement: Eliminación de tipo de emergencia", () => {
  it("Scenario: Eliminar con confirmación", async () => {
    const created = await create();
    const response = await member.DELETE(new Request(`${BASE}/${created.id}`, { method: "DELETE" }), ctx({ id: String(created.id) }));
    expect(response.status).toBe(204);
    expect(await count()).toBe(0);
    // Los archivos quedan en disco, como en el legado (A-003-04).
    expect(existsSync(path.join(env.media, created.icon))).toBe(true);
    const again = await member.DELETE(new Request(`${BASE}/${created.id}`, { method: "DELETE" }), ctx({ id: String(created.id) }));
    expect(again.status).toBe(404);
  });
});

describe("Requirement: API de pantalla de tipos de emergencia", () => {
  it("Scenario: Búsqueda por nombre", async () => {
    await create({ name: "Derrame de crudo" });
    await create({ name: "Fauna atropellada" });
    const body = await (await collection.GET(new Request(`${BASE}?q=fauna`))).json();
    expect(body.total).toBe(1);
    expect(body.items.map((i: { name: string }) => i.name)).toEqual(["Fauna atropellada"]);
  });

  it("Scenario: Edición parcial por JSON", async () => {
    const created = await create();
    const response = await member.PATCH(json("PATCH", `${BASE}/${created.id}`, { name: "Derrame" }), ctx({ id: String(created.id) }));
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body).toEqual({ ...created, name: "Derrame" });
    expect(body.iconUrl).toBe(`/media/${created.icon}`);
  });

  it("Scenario: Tipo inexistente", async () => {
    const response = await member.GET(new Request(`${BASE}/999`), ctx({ id: "999" }));
    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ detail: "No encontrado." });
    const bad = await member.GET(new Request(`${BASE}/abc`), ctx({ id: "abc" }));
    expect(bad.status).toBe(404);
  });

  it("lista: orden por defecto -id, ordering y paginación de 100", async () => {
    await create({ name: "Fauna atropellada", area1: "5" });
    await create({ name: "Derrame de crudo", area1: "1" });
    const byDefault = await (await collection.GET(new Request(BASE))).json();
    expect(byDefault).toMatchObject({ total: 2, page: 1, size: 100 });
    expect(byDefault.items.map((i: { name: string }) => i.name)).toEqual(["Derrame de crudo", "Fauna atropellada"]);
    const byArea = await (await collection.GET(new Request(`${BASE}?ordering=-area1`))).json();
    expect(byArea.items.map((i: { area1: number }) => i.area1)).toEqual([5, 1]);
    const byName = await (await collection.GET(new Request(`${BASE}?ordering=name`))).json();
    expect(byName.items[0].name).toBe("Derrame de crudo");
  });

  it("guarda de escritura: formulario urlencoded → 415", async () => {
    const response = await collection.POST(
      new Request(BASE, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: "name=X" }),
    );
    expect(response.status).toBe(415);
  });
});
