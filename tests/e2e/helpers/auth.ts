import { execFileSync } from "node:child_process";
import path from "node:path";
import { expect, type Page } from "@playwright/test";
import { E2E_DB_FILE } from "../../../playwright.config";

const ROOT = path.resolve(__dirname, "../../..");
export const E2E_PASSWORD = "clave-e2e-123";
let counter = 0;

export type SeedInput = { email?: string; groups?: string[]; isStaff?: boolean; isSuperuser?: boolean; isActive?: boolean };

/** Crea un usuario en el sqlite del webServer (mismo servicio createUser de la app). */
export function seedUser(input: SeedInput = {}): { id: number; email: string; username: string } {
  counter += 1;
  const email = input.email ?? `e2e${counter}.${Date.now()}@x.co`;
  const out = execFileSync(
    path.join(ROOT, "node_modules/.bin/tsx"),
    ["tests/e2e/helpers/seed-user.ts", JSON.stringify({ password: E2E_PASSWORD, ...input, email })],
    { cwd: ROOT, env: { ...process.env, DATABASE_URL: `file:${path.join(ROOT, E2E_DB_FILE)}` }, encoding: "utf8" },
  );
  return JSON.parse(out);
}

export function seedCompanyAdmin(input: SeedInput = {}) {
  return seedUser({ groups: ["Administrador de Empresa"], ...input });
}

/** Entra por la pantalla /auth y espera la redirección a "/". */
export async function loginAs(page: Page, email: string, password = E2E_PASSWORD) {
  await page.goto("/auth");
  await page.getByLabel("Nombre de usuario").fill(email);
  await page.getByLabel("Contraseña").fill(password);
  await page.getByRole("button", { name: "Iniciar Sesión" }).click();
  await expect(page).toHaveURL(/\/$/);
}
