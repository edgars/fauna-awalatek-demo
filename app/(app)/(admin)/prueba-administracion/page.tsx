import { notFound } from "next/navigation";
import { connection } from "next/server";
import { PageHeader } from "@/components/app-shell/page-header";

// Pantalla de prueba del grupo "Administración" (tarea 3.5 de la 035): solo existe con
// E2E_TEST_PAGES=1 (lo define playwright.config.ts); en cualquier otro arranque responde 404.
export default async function AdminTestPage() {
  await connection();
  if (process.env.E2E_TEST_PAGES !== "1") notFound();
  return <PageHeader breadcrumbs={[{ label: "Administración" }]} title="Prueba de administración" />;
}
