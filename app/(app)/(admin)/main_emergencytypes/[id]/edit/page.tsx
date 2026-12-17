import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/app-shell/page-header";
import { EmergencyTypeEdit } from "@/components/emergency-types/emergency-type-edit";
import { LoadingState } from "@/components/states/loading-state";

export const metadata: Metadata = { title: "Tipo de Emergencia" };

const CRUMBS = [
  { label: "Administración" },
  { label: "Tipos de Emergencia", href: "/main_emergencytypes" },
  { label: "Tipo de Emergencia" },
];

// El id sale de la URL en el navegador (`useParams`); mientras llega, la cabecera genérica y "Cargando…".
export default function EditEmergencyTypePage() {
  return (
    <Suspense
      fallback={
        <>
          <PageHeader breadcrumbs={CRUMBS} title="Tipo de Emergencia" />
          <LoadingState />
        </>
      }
    >
      <EmergencyTypeEdit />
    </Suspense>
  );
}
