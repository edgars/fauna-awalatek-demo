import { existsSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { loginAs, seedCompanyAdmin } from "./helpers/auth";

// 035: toda pantalla exige sesión; cada prueba entra antes como administrador de empresa.
test.beforeEach(async ({ page }) => {
  await loginAs(page, seedCompanyAdmin().email);
  await page.goto("about:blank");
});

test.describe("Requirement: Arranque de la aplicación", () => {
  test("Scenario: Arrancar con la base vacía", async ({ page, request }, testInfo) => {
    // La ejecución empieza sin tests/.tmp: `npm run start` crea el sqlite al migrar.
    expect(existsSync("tests/.tmp/e2e.db")).toBe(true);
    const health = await request.get("/api/health");
    expect(health.status()).toBe(200);
    expect(await health.json()).toEqual({ status: "ok" });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: "Inicio" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Abrir o cerrar el menú" })).toBeVisible();
    if (testInfo.project.name === "desktop-1366") {
      await expect(page.locator('[data-slot="sidebar"]').getByText("Chilasi")).toBeVisible();
    }
  });
});

test.describe("Requirement: Layout común", () => {
  test("Scenario: Página inicial", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop-1366", "escenario de escritorio");
    await page.goto("/");
    await expect(page).toHaveTitle("Inicio · Chilasi");
    await expect(page.locator('[data-slot="sidebar"]').getByText("Chilasi")).toBeVisible();
    const crumbs = page.getByRole("navigation", { name: "Migas de pan" });
    await expect(crumbs.getByText("Inicio")).toBeVisible();
    await expect(page.getByRole("heading", { level: 1, name: "Inicio" })).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await page.screenshot({ path: testInfo.outputPath("inicio-1366.png"), fullPage: true });
  });

  test("Scenario: Pantalla estrecha", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "mobile-390", "escenario de 390 px");
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: "Inicio" })).toBeVisible();
    const sidebarSheet = page.locator('[data-mobile="true"]');
    await expect(sidebarSheet).toHaveCount(0);
    const menuButton = page.getByRole("button", { name: "Abrir o cerrar el menú" });
    await expect(menuButton).toBeVisible();
    await menuButton.click();
    await expect(sidebarSheet).toBeVisible();
    await expect(sidebarSheet.getByText("Chilasi")).toBeVisible();
    await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished)));
    await page.screenshot({ path: testInfo.outputPath("inicio-390-menu.png") });
    await page.keyboard.press("Escape");
    await expect(sidebarSheet).toHaveCount(0);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    await page.screenshot({ path: testInfo.outputPath("inicio-390.png"), fullPage: true });
  });

  test("operable por teclado: el botón de menú recibe foco", async ({ page }) => {
    await page.goto("/");
    // 035: el contenido llega tras comprobar la sesión (Suspense); se espera a que esté.
    await expect(page.getByRole("heading", { level: 1, name: "Inicio" })).toBeVisible();
    await page.keyboard.press("Tab");
    const focused = await page.evaluate(() => document.activeElement?.tagName);
    expect(["A", "BUTTON"]).toContain(focused);
  });
});
