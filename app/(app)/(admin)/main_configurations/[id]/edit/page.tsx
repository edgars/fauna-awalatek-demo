import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/app-shell/page-header";
import { LoadingState } from "@/components/states/loading-state";
import { getDb } from "@/lib/db";
import { configurationSelect } from "@/lib/main-configurations/schema";
import { ConfigurationForm } from "../../_components/configuration-form";

export const metadata: Metadata = { title: "Editar configuración" };

// D-002-04: la barra lateral de la 001 lee usePathname fuera de Suspense; con parámetro de ruta
// esta página se renderiza por petición.
export const instant = false;

export default function EditConfigurationPage({ params }: PageProps<"/main_configurations/[id]/edit">) {
  return (
    <>
      <PageHeader
        breadcrumbs={[
          { label: "Administración" },
          { label: "Configuraciones", href: "/main_configurations" },
          { label: "Editar configuración" },
        ]}
        title="Editar configuración"
      />
      <Suspense fallback={<LoadingState rows={2} />}>
        <EditConfiguration params={params} />
      </Suspense>
    </>
  );
}

async function EditConfiguration({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d+$/.test(id) || !Number.isSafeInteger(Number(id))) notFound();
  const configuration = await getDb().mainConfiguration.findUnique({
    where: { id: Number(id) },
    select: configurationSelect,
  });
  if (!configuration) notFound();
  return <ConfigurationForm key={configuration.id} configuration={configuration} />;
}
