import { expect, test } from "@playwright/test";
import { E2E_PASSWORD, loginAs, seedCompanyAdmin, seedUser } from "./helpers/auth";

test.describe("Requirement: Guarda de rutas", () => {
  test("Scenario: Pantalla sin sesión", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/auth\?next=%2F$/);
    await expect(page.getByRole("heading", { level: 1, name: "Iniciar Sesión" })).toBeVisible();
    await page.goto("/prueba-administracion");
    await expect(page).toHaveURL(/\/auth\?next=%2Fprueba-administracion$/);
  });

  test("Scenario: Administración sin ser personal", async ({ page }) => {
    await loginAs(page, seedCompanyAdmin().email);
    await page.goto("/prueba-administracion");
    await expect(page.getByTestId("forbidden-state")).toHaveText("No tienes acceso a esta sección.");
    await expect(page.getByRole("heading", { name: "Prueba de administración" })).toHaveCount(0);
  });

  test("personal ve la pantalla de administración", async ({ page }) => {
    await loginAs(page, seedUser({ isStaff: true }).email);
    await page.goto("/prueba-administracion");
    await expect(page.getByRole("heading", { level: 1, name: "Prueba de administración" })).toBeVisible();
  });

  test("cookie inventada: la pantalla redirige a /auth", async ({ page, context, baseURL }) => {
    await context.addCookies([{ name: "fauna_session", value: "inventada", url: baseURL! }]);
    await page.goto("/");
    await expect(page).toHaveURL(/\/auth$/);
  });
});

test.describe("Requirement: Login web restringido", () => {
  test("Scenario: Administrador de empresa entra", async ({ page }, testInfo) => {
    const user = seedCompanyAdmin();
    await page.goto("/auth");
    await expect(page).toHaveTitle("Iniciar Sesión · Chilasi");
    await page.screenshot({ path: testInfo.outputPath(`login-${testInfo.project.name}.png`), fullPage: true });
    await page.getByLabel("Nombre de usuario").fill(user.email);
    await page.getByLabel("Contraseña").fill(E2E_PASSWORD);
    await page.getByRole("button", { name: "Iniciar Sesión" }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole("heading", { level: 1, name: "Inicio" })).toBeVisible();
  });

  test("Scenario: Usuario sin acceso (pantalla)", async ({ page }, testInfo) => {
    const user = seedUser({ groups: ["admin"] });
    await page.goto("/auth");
    await page.getByLabel("Nombre de usuario").fill(user.email);
    await page.getByLabel("Contraseña").fill(E2E_PASSWORD);
    await page.getByRole("button", { name: "Iniciar Sesión" }).click();
    await expect(page.locator('[data-slot="alert"]')).toHaveText("No tienes acceso a esta sección.");
    await expect(page).toHaveURL(/\/auth$/);
    await page.screenshot({ path: testInfo.outputPath(`login-error-${testInfo.project.name}.png`), fullPage: true });
  });

  test("Scenario: Credenciales erróneas (pantalla)", async ({ page }) => {
    await page.goto("/auth");
    await page.getByLabel("Nombre de usuario").fill("nadie@x.co");
    await page.getByLabel("Contraseña").fill("mala");
    await page.keyboard.press("Enter");
    await expect(page.locator('[data-slot="alert"]')).toHaveText("Usuario o contraseña inválidos.");
  });

  test("Scenario: El login ignora next (pantalla)", async ({ page }) => {
    const user = seedCompanyAdmin();
    await page.goto("/auth?next=https://otro.example");
    await page.getByLabel("Nombre de usuario").fill(user.email);
    await page.getByLabel("Contraseña").fill(E2E_PASSWORD);
    await page.getByRole("button", { name: "Iniciar Sesión" }).click();
    await expect(page).toHaveURL(/^http:\/\/localhost:\d+\/$/);
  });
});

test.describe("Requirement: Logout web", () => {
  test("Scenario: Salir", async ({ page }, testInfo) => {
    await loginAs(page, seedCompanyAdmin().email);
    if (testInfo.project.name === "mobile-390") {
      await page.getByRole("button", { name: "Abrir o cerrar el menú" }).click();
    }
    await page.getByRole("link", { name: "Salir" }).click();
    await expect(page).toHaveURL(/\/auth$/);
    await page.goto("/");
    await expect(page).toHaveURL(/\/auth\?next=%2F$/);
  });
});

test.describe("Requirement: Obtener tokens JWT (HTTP, caminos del legado)", () => {
  test("login, API con Bearer y refresh con barra final", async ({ request }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop-1366", "una sola vez");
    const user = seedUser();
    const login = await request.post("/api/main/login/", {
      form: { email: user.email, password: E2E_PASSWORD },
      maxRedirects: 0,
    });
    expect(login.status()).toBe(200);
    const tokens = await login.json();
    const refreshed = await request.post("/api/main/refresh/", { data: { refresh: tokens.refresh }, maxRedirects: 0 });
    expect(refreshed.status()).toBe(200);
    const reused = await request.post("/api/main/refresh/", { data: { refresh: tokens.refresh }, maxRedirects: 0 });
    expect(reused.status()).toBe(452);
    expect(await reused.json()).toBe("token_not_valid");
    const noAuth = await request.post("/api/main/logout/", { data: { refresh_token: "x" }, maxRedirects: 0 });
    expect(noAuth.status()).toBe(401);
    // D-035-03: sin barra también responde; las pantallas siguen yendo a la forma sin barra.
    const noSlash = await request.post("/api/main/login", { data: { email: user.email, password: E2E_PASSWORD } });
    expect(noSlash.status()).toBe(200);
    const screen = await request.get("/auth/", { maxRedirects: 0 });
    expect(screen.status()).toBe(308);
    expect(screen.headers()["location"]).toMatch(/\/auth$/);
  });
});
