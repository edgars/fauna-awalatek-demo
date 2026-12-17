import { notFound } from "next/navigation";
import { ForbiddenState } from "@/components/states/forbidden-state";
import { hasAdminAccess } from "@/lib/api/admin-guard";
import { getDb } from "@/lib/db";
import { configurationSelect } from "@/lib/main-configurations/schema";
import { ConfigurationForm } from "./configuration-form";

// Formularios de servidor detrás del punto único de acceso (D-002-05), el mismo de la API.

export async function NewConfiguration() {
  if (!(await hasAdminAccess())) return <ForbiddenState />;
  return <ConfigurationForm />;
}

export async function EditConfiguration({ params }: { params: Promise<{ id: string }> }) {
  // `params` primero: mantiene el segmento por petición (D-002-04); el registro solo se lee
  // después de la guarda.
  const { id } = await params;
  if (!(await hasAdminAccess())) return <ForbiddenState />;
  if (!/^\d+$/.test(id) || !Number.isSafeInteger(Number(id))) notFound();
  const configuration = await getDb().mainConfiguration.findUnique({
    where: { id: Number(id) },
    select: configurationSelect,
  });
  if (!configuration) notFound();
  return <ConfigurationForm key={configuration.id} configuration={configuration} />;
}
