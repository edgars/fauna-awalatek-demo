import { Suspense } from "react";
import type { Metadata } from "next";
import { PageHeader } from "@/components/app-shell/page-header";
import { LoadingState } from "@/components/states/loading-state";
import { EditConfiguration } from "../../_components/guarded-forms";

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
