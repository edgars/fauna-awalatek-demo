import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { test as base, expect, type APIRequestContext, type Page } from "@playwright/test";
import { E2E_DB_FILE } from "../../playwright.config";
import { SESSION_COOKIE } from "../helpers/staff-session";

// 003-main-emergencytypes — pantallas y rutas públicas contra la app construida.
// Revisión 1, ítem 1: las pantallas y la API de administración se usan con una sesión real de
// personal (`page` y `request`) cuando la 035 ya creó sus tablas; las rutas públicas se prueban con
// `anon`, sin ninguna cookie.
const test = base.extend<{ anon: APIRequestContext }, { staffCookie: string | null }>({
  staffCookie: [
    async ({}, provide) => {
      const output = execFileSync(
        path.resolve("node_modules/.bin/tsx"),
        ["tests/helpers/create-session-cli.ts", `file:./${E2E_DB_FILE}`, "staff"],
        { encoding: "utf8" },
      );
      await provide(output.trim() || null);
    },
    { scope: "worker" },
  ],
  request: async ({ playwright, baseURL, staffCookie }, provide) => {
    const context = await playwright.request.newContext({
      baseURL,
      extraHTTPHeaders: staffCookie ? { Cookie: staffCookie } : {},
    });
    await provide(context);
    await context.dispose();
  },
  anon: async ({ playwright, baseURL }, provide) => {
    const context = await playwright.request.newContext({ baseURL });
    await provide(context);
    await context.dispose();
  },
  page: async ({ page, baseURL, staffCookie }, provide) => {
    if (staffCookie && baseURL) {
      const value = staffCookie.slice(SESSION_COOKIE.length + 1);
      await page.context().addCookies([{ name: SESSION_COOKIE, value, url: baseURL }]);
    }
    await provide(page);
  },
});
const API = "/api/main_emergencytypes";
const PNG = readFileSync(path.resolve("public/static/images/markers/red.png"));
const PNG_BLUE = readFileSync(path.resolve("public/static/images/markers/blue.png"));
const SHOTS = path.resolve("orquestracao/003");

type Dto = { id: number; name: string; icon: string; market: string; markerColor: string; area1: number };

async function reset(request: APIRequestContext) {
  const list = await (await request.get(`${API}?size=100`)).json();
  for (const item of list.items as Dto[]) {
    expect((await request.delete(`${API}/${item.id}`)).status()).toBe(204);
  }
}

async function seed(request: APIRequestContext, name: string, extra: Record<string, string> = {}): Promise<Dto> {
  const response = await request.post(API, {
    multipart: {
      name,
      area1: "0",
      area2: "0",
      area3: "0",
      ...extra,
      icon: { name: "icono.png", mimeType: "image/png", buffer: PNG },
      market: { name: "pin.png", mimeType: "image/png", buffer: PNG_BLUE },
    },
  });
  expect(response.status()).toBe(201);
  return response.json();
}

async function getType(request: APIRequestContext, id: number): Promise<Dto> {
  return (await request.get(`${API}/${id}`)).json();
}

const desktopOnly = (name: string) => test.skip(name !== "desktop-1366", "escenario de escritorio");

async function settle(page: Page) {
  await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished)));
}

test.describe.configure({ mode: "serial" });

test.describe("Requirement: Lista de tipos de emergencia", () => {
  test("Scenario: Lista vacía", async ({ page, request }, testInfo) => {
    desktopOnly(testInfo.project.name);
    await reset(request);
    await page.goto("/main_emergencytypes");
    await expect(page.getByRole("heading", { level: 1, name: "Tipos de Emergencia" })).toBeVisible();
    const empty = page.getByTestId("empty-state");
    await expect(empty).toBeVisible();
    await expect(empty.getByRole("link", { name: "Nuevo" })).toBeVisible();
  });

  test("Scenario: Abrir la lista", async ({ page, request }, testInfo) => {
    await reset(request);
    await seed(request, "Fauna atropellada");
    await seed(request, "Derrame de crudo");
    await page.goto("/main_emergencytypes");
    await expect(page).toHaveTitle("Tipos de Emergencia · Chilasi");
    const table = page.getByTestId("data-table");
    await expect(table).toBeVisible();
    const headers = await table.locator("thead th").allTextContents();
    expect(headers).toEqual([
      "ID",
      "Nombre",
      "Area de Incidencia 1",
      "Area de Incidencia 2",
      "Area de Incidencia 3",
      "Icono",
      "Marcador",
    ]);
    const rows = table.locator("tbody tr");
    await expect(rows).toHaveCount(2);
    await expect(rows.nth(0).getByRole("textbox", { name: /^Nombre de/ })).toHaveValue("Derrame de crudo");
    await expect(rows.nth(1).getByRole("textbox", { name: /^Nombre de/ })).toHaveValue("Fauna atropellada");
    const images = rows.nth(0).locator("img");
    await expect(images).toHaveCount(2);
    for (const img of await images.all()) {
      expect(await img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
      await expect(img).toHaveAttribute("width", "48");
    }
    await expect(page.getByRole("search")).toHaveCount(0); // sin búsqueda ni filtros (A-003-02)
    // El ítem del menú depende del usuario de la 035 (getNavigation); hasta entonces se prueba en
    // tests/unit/emergency-types.test.ts.
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    const size = testInfo.project.name === "desktop-1366" ? "1366" : "390";
    await page.screenshot({ path: path.join(SHOTS, `lista-${size}.png`), fullPage: true });
  });
});

test.describe("Requirement: Edición en la lista", () => {
  test("Scenario: Guardar cambios en la lista", async ({ page, request }, testInfo) => {
    desktopOnly(testInfo.project.name);
    await reset(request);
    const fauna = await seed(request, "Fauna atropellada");
    const derrame = await seed(request, "Derrame de crudo");
    await page.goto("/main_emergencytypes");
    const patches: { url: string; body: string | null }[] = [];
    page.on("request", (req) => {
      if (req.method() === "PATCH") patches.push({ url: req.url(), body: req.postData() });
    });
    const save = page.getByRole("button", { name: "Guardar" });
    await expect(save).toBeDisabled();
    const cell = page.getByRole("textbox", { name: "Area de Incidencia 1 de Fauna atropellada" });
    await cell.fill("50");
    await save.click();
    await expect(page.getByText("Cambios guardados.")).toBeVisible();
    expect(patches).toHaveLength(1);
    expect(patches[0].url).toMatch(new RegExp(`${API}/${fauna.id}$`));
    expect(JSON.parse(patches[0].body ?? "")).toEqual({ area1: 50 });
    await expect(page.getByRole("textbox", { name: "Area de Incidencia 1 de Fauna atropellada" })).toHaveValue("50");
    expect((await getType(request, fauna.id)).area1).toBe(50);
    expect((await getType(request, derrame.id)).area1).toBe(0);
  });

  test("Scenario: Error en una celda", async ({ page, request }, testInfo) => {
    desktopOnly(testInfo.project.name);
    await reset(request);
    const fauna = await seed(request, "Fauna atropellada");
    await page.goto("/main_emergencytypes");
    await page.getByRole("textbox", { name: "Nombre de Fauna atropellada" }).fill("");
    await page.getByRole("button", { name: "Guardar" }).click();
    const row = page.getByTestId("data-table").locator("tbody tr").first();
    await expect(row.getByText("Este campo es obligatorio.")).toBeVisible();
    expect((await getType(request, fauna.id)).name).toBe("Fauna atropellada");
  });
});

test.describe("Revisión 1, ítem 2 — edición en la lista durante el guardado", () => {
  test("no se pierde lo tecleado mientras se guarda", async ({ page, request }, testInfo) => {
    desktopOnly(testInfo.project.name);
    await reset(request);
    const fauna = await seed(request, "Fauna atropellada");
    const derrame = await seed(request, "Derrame de crudo");
    await page.goto("/main_emergencytypes");
    let release: () => void = () => undefined;
    const held = new Promise<void>((resolve) => (release = resolve));
    await page.route(`**${API}/${fauna.id}`, async (route) => {
      if (route.request().method() === "PATCH") await held;
      await route.continue();
    });
    await page.getByRole("textbox", { name: "Area de Incidencia 1 de Fauna atropellada" }).fill("50");
    await page.getByRole("button", { name: "Guardar" }).click();
    await expect(page.getByRole("button", { name: "Guardando…" })).toBeVisible();
    // Durante el envío las celdas no aceptan cambios nuevos (no se pueden perder al terminar).
    const other = page.getByRole("textbox", { name: "Area de Incidencia 2 de Derrame de crudo" });
    await expect(other).toBeDisabled();
    await expect(page.getByRole("textbox", { name: "Nombre de Fauna atropellada" })).toBeDisabled();
    release();
    await expect(page.getByText("Cambios guardados.")).toBeVisible();
    await expect(other).toBeEnabled();
    await other.fill("7");
    await page.getByRole("button", { name: "Guardar" }).click();
    await expect(page.getByText("Cambios guardados.")).toHaveCount(1);
    await expect.poll(async () => (await getType(request, derrame.id)) as Dto & { area2: number }).toMatchObject({ area2: 7 });
    expect((await getType(request, fauna.id)).area1).toBe(50);
  });
});

test.describe("Revisión 2 — guardar en la lista con más de una página", () => {
  test("la página elegida se mantiene tras el guardado", async ({ page, request }, testInfo) => {
    desktopOnly(testInfo.project.name);
    test.setTimeout(120_000);
    await reset(request);
    for (let i = 1; i <= 101; i += 1) await seed(request, `Tipo ${String(i).padStart(3, "0")}`);
    await page.goto("/main_emergencytypes");
    await expect(page.getByText("Página 1 de 2")).toBeVisible();
    const first = page.getByTestId("data-table").locator("tbody tr").first();
    const firstName = await first.getByRole("textbox", { name: /^Nombre de/ }).inputValue();
    let release: () => void = () => undefined;
    const held = new Promise<void>((resolve) => (release = resolve));
    await page.route(`**${API}/*`, async (route) => {
      if (route.request().method() === "PATCH") await held;
      await route.continue();
    });
    await first.getByRole("textbox", { name: /^Area de Incidencia 1 de/ }).fill("9");
    await page.getByRole("button", { name: "Guardar" }).click();
    await expect(page.getByRole("button", { name: "Guardando…" })).toBeVisible();
    // Durante el envío no se puede cambiar de página (la recarga posterior no la deshace).
    const next = page.getByRole("button", { name: "Página siguiente" });
    await next.click({ force: true, timeout: 2_000 }).catch(() => undefined);
    await expect(page.getByText("Página 1 de 2")).toBeVisible();
    release();
    await expect(page.getByText("Cambios guardados.")).toBeVisible();
    await expect(page.getByRole("textbox", { name: `Area de Incidencia 1 de ${firstName}` })).toHaveValue("9");
    // Al concluir, el cambio de página vuelve a estar disponible y se mantiene.
    await expect(next).toBeEnabled();
    await next.click();
    await expect(page.getByText("Página 2 de 2")).toBeVisible();
    await page.waitForTimeout(1_000);
    await expect(page.getByText("Página 2 de 2")).toBeVisible();
    await expect(page.getByTestId("data-table").locator("tbody tr")).toHaveCount(1);
  });

  test("un guardado que termina después de cambiar de página no la deshace", async ({ page, request }, testInfo) => {
    desktopOnly(testInfo.project.name);
    // Los tipos de la prueba anterior siguen (101): la página 2 tiene uno.
    await page.goto("/main_emergencytypes");
    await expect(page.getByText("Página 1 de 2")).toBeVisible();
    const gets: string[] = [];
    page.on("request", (req) => {
      if (req.method() === "GET" && req.url().includes(`${API}?`)) gets.push(new URL(req.url()).searchParams.get("page") ?? "");
    });
    const first = page.getByTestId("data-table").locator("tbody tr").first();
    await first.getByRole("textbox", { name: /^Area de Incidencia 2 de/ }).fill("3");
    await page.getByRole("button", { name: "Guardar" }).click();
    await expect(page.getByText("Cambios guardados.")).toBeVisible();
    await page.getByRole("button", { name: "Página siguiente" }).click();
    await expect(page.getByText("Página 2 de 2")).toBeVisible();
    await page.waitForTimeout(1_000);
    await expect(page.getByText("Página 2 de 2")).toBeVisible();
    expect(gets.at(-1)).toBe("2");
    await reset(request);
  });
});

test.describe("Requirement: Alta de tipo de emergencia", () => {
  test("Scenario: Guardar un tipo válido", async ({ page, request, anon }, testInfo) => {
    desktopOnly(testInfo.project.name);
    await reset(request);
    await page.goto("/main_emergencytypes/new");
    await expect(page.getByRole("heading", { level: 1, name: "Nuevo Tipo de Emergencia" })).toBeVisible();
    const labels = await page.locator("form label").allTextContents();
    expect(labels.map((l) => l.replace("*", "").trim())).toEqual([
      "Nombre",
      "Icono",
      "Marcador",
      "Color del marcador",
      "Area de Incidencia 1",
      "Area de Incidencia 2",
      "Area de Incidencia 3",
    ]);
    await expect(page.getByLabel("Area de Incidencia 1")).toHaveValue("0");
    await expect(page.getByLabel("Color del marcador")).toHaveText(/Rojo/);
    await page.getByLabel("Nombre").fill("Derrame de crudo");
    await page.locator("input#icon").setInputFiles({ name: "derrame.png", mimeType: "image/png", buffer: PNG });
    await page.locator("input#market").setInputFiles({ name: "pin.png", mimeType: "image/png", buffer: PNG_BLUE });
    await page.screenshot({ path: path.join(SHOTS, "formulario-1366.png"), fullPage: true });
    await page.getByRole("button", { name: "Guardar" }).click();
    await expect(page.getByText("Tipo de Emergencia creado.")).toBeVisible();
    await expect(page).toHaveURL(/\/main_emergencytypes$/);
    await expect(page.getByRole("textbox", { name: "Nombre de Derrame de crudo" })).toBeVisible();
    const list = await (await request.get(API)).json();
    const created = list.items[0] as Dto;
    expect(created.icon).toBe(`emergencies/${created.id}/derrame.png`);
    expect(created.market).toBe(`emergencies/${created.id}/pin.png`);
    const served = await anon.get(`/media/${created.icon}`);
    expect(served.status()).toBe(200);
    expect(served.headers()["content-type"]).toBe("image/png");
  });

  test("Scenario: Guardar sin un campo obligatorio", async ({ page, request }, testInfo) => {
    desktopOnly(testInfo.project.name);
    await reset(request);
    await page.goto("/main_emergencytypes/new");
    const posts: string[] = [];
    page.on("request", (req) => {
      if (req.method() === "POST") posts.push(req.url());
    });
    await page.getByRole("button", { name: "Guardar" }).click();
    const form = page.locator("form");
    await expect(form.getByText("Este campo es obligatorio.")).toHaveCount(3); // Nombre, Icono, Marcador
    await expect(page.getByLabel("Nombre")).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByLabel("Icono")).toHaveAttribute("aria-invalid", "true");
    expect(posts).toEqual([]);
    expect((await (await request.get(API)).json()).total).toBe(0);
  });

  test("formulario a 390 px", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "mobile-390", "print de 390 px");
    await page.goto("/main_emergencytypes/new");
    await expect(page.getByRole("heading", { level: 1, name: "Nuevo Tipo de Emergencia" })).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    await page.screenshot({ path: path.join(SHOTS, "formulario-390.png"), fullPage: true });
  });
});

test.describe("Requirement: Edición de tipo de emergencia", () => {
  test("Scenario: Modificar un tipo", async ({ page, request }, testInfo) => {
    desktopOnly(testInfo.project.name);
    await reset(request);
    const derrame = await seed(request, "Derrame de crudo", { area2: "4" });
    await page.goto(`/main_emergencytypes/${derrame.id}/edit`);
    await expect(page.getByRole("heading", { level: 1, name: "Derrame de crudo" })).toBeVisible();
    await expect(page.getByTestId("icon-current")).toBeVisible();
    await expect(page.getByTestId("market-current")).toBeVisible();
    const patches: (string | null)[] = [];
    page.on("request", (req) => {
      if (req.method() === "PATCH") patches.push(req.postData());
    });
    await page.getByLabel("Color del marcador").click();
    await page.getByRole("option", { name: "Naranja" }).click();
    await page.getByRole("button", { name: "Guardar" }).click();
    await expect(page.getByText("Cambios guardados.")).toBeVisible();
    expect(patches.map((p) => JSON.parse(p ?? ""))).toEqual([{ markerColor: "orange" }]);
    const after = await getType(request, derrame.id);
    expect(after).toMatchObject({ markerColor: "orange", icon: derrame.icon, market: derrame.market, area1: 0 });
    expect((after as Dto & { area2: number }).area2).toBe(4);
  });

  test("Scenario: Reemplazar el icono", async ({ page, request, anon }, testInfo) => {
    desktopOnly(testInfo.project.name);
    await reset(request);
    const derrame = await seed(request, "Derrame de crudo");
    await page.goto(`/main_emergencytypes/${derrame.id}/edit`);
    await page.locator("input#icon").setInputFiles({ name: "nuevo.png", mimeType: "image/png", buffer: PNG_BLUE });
    await page.getByRole("button", { name: "Guardar" }).click();
    await expect(page.getByText("Cambios guardados.")).toBeVisible();
    const after = await getType(request, derrame.id);
    expect(after.icon).toBe(`emergencies/${derrame.id}/nuevo.png`);
    expect(after.market).toBe(derrame.market);
    expect((await anon.get(`/media/${derrame.icon}`)).status()).toBe(200); // el anterior sigue en disco
    await expect(page.getByTestId("icon-current")).toHaveAttribute("src", `/media/${after.icon}`);
  });
});

test.describe("Requirement: Eliminación de tipo de emergencia", () => {
  test("Scenario: Cancelar la eliminación", async ({ page, request }, testInfo) => {
    desktopOnly(testInfo.project.name);
    await reset(request);
    const derrame = await seed(request, "Derrame de crudo");
    await page.goto(`/main_emergencytypes/${derrame.id}/edit`);
    await expect(page.getByRole("heading", { level: 1, name: "Derrame de crudo" })).toBeVisible();
    const writes: string[] = [];
    page.on("request", (req) => {
      if (req.method() !== "GET") writes.push(`${req.method()} ${req.url()}`);
    });
    await page.getByRole("button", { name: "Eliminar" }).click();
    const dialog = page.getByRole("alertdialog");
    await expect(dialog.getByText("¿Eliminar el tipo de emergencia «Derrame de crudo»?")).toBeVisible();
    await dialog.getByRole("button", { name: "Cancelar" }).click();
    await expect(dialog).toHaveCount(0);
    expect(writes).toEqual([]);
    expect((await request.get(`${API}/${derrame.id}`)).status()).toBe(200);
  });

  test("Scenario: Eliminar con confirmación", async ({ page, request }, testInfo) => {
    desktopOnly(testInfo.project.name);
    await reset(request);
    const derrame = await seed(request, "Derrame de crudo");
    await page.goto(`/main_emergencytypes/${derrame.id}/edit`);
    await page.getByRole("button", { name: "Eliminar" }).click();
    const dialog = page.getByRole("alertdialog");
    await settle(page);
    const response = page.waitForResponse((r) => r.request().method() === "DELETE");
    await dialog.getByRole("button", { name: "Eliminar" }).click();
    expect((await response).status()).toBe(204);
    await expect(page.getByText("Tipo de Emergencia eliminado.")).toBeVisible();
    await expect(page).toHaveURL(/\/main_emergencytypes$/);
    await expect(page.getByTestId("empty-state")).toBeVisible();
    expect((await request.get(`${API}/${derrame.id}`)).status()).toBe(404);
  });

  test("id inexistente muestra No encontrado.", async ({ page }, testInfo) => {
    desktopOnly(testInfo.project.name);
    await page.goto("/main_emergencytypes/999999/edit");
    await expect(page.getByTestId("empty-state").getByText("No encontrado.")).toBeVisible();
  });
});

test.describe("Requirement: URLs de marcador y API pública (HTTP)", () => {
  test("Scenario: Marcador por defecto", async ({ anon }, testInfo) => {
    desktopOnly(testInfo.project.name);
    const response = await anon.get("/static/images/markers/orange.png");
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toBe("image/png");
  });

  test("Scenario: Lista pública", async ({ request, anon }, testInfo) => {
    desktopOnly(testInfo.project.name);
    await reset(request);
    const created = await seed(request, "Derrame de crudo");
    const base = new URL(testInfo.project.use.baseURL ?? "http://localhost:3100").origin;
    for (const url of ["/api/main/emergencies/", "/api/main/emergencies"]) {
      const response = await anon.get(url);
      expect(response.status()).toBe(200);
      expect(await response.json()).toEqual([
        {
          id: created.id,
          name: "Derrame de crudo",
          icon: `${base}/media/${created.icon}`,
          market: `${base}/media/${created.market}`,
          area_1: 0,
          area_2: 0,
          area_3: 0,
        },
      ]);
    }
    for (const url of [`/api/main/emergencies/${created.id}/`, `/api/main/emergencies/${created.id}`]) {
      expect((await anon.get(url)).status()).toBe(200);
    }
  });

  test("Scenario: Detalle inexistente", async ({ anon }, testInfo) => {
    desktopOnly(testInfo.project.name);
    const response = await anon.get("/api/main/emergencies/999999/");
    expect(response.status()).toBe(404);
    expect(await response.json()).toEqual({ detail: "No encontrado." });
  });

  test("Scenario: Escritura en la API pública", async ({ anon }, testInfo) => {
    desktopOnly(testInfo.project.name);
    const response = await anon.post("/api/main/emergencies/", { data: {} });
    expect(response.status()).toBe(405);
  });

  test("Scenario: Ruta fuera de la carpeta", async ({ anon }, testInfo) => {
    desktopOnly(testInfo.project.name);
    const response = await anon.get("/media/..%2F..%2F.env");
    expect(response.status()).toBe(404);
    expect(await response.json()).toEqual({ detail: "No encontrado." });
  });
});

test.describe("Revisión 1, ítem 1 — API de administración sin sesión (con la 035)", () => {
  test("la API de pantalla responde 401 sin sesión y la pública sigue abierta", async ({ anon, staffCookie }, testInfo) => {
    desktopOnly(testInfo.project.name);
    test.skip(staffCookie === null, "la 035 todavía no creó users_user/auth_session");
    expect((await anon.get(API)).status()).toBe(401);
    expect((await anon.get("/api/main/emergencies/")).status()).toBe(200);
  });
});
