import type { Metadata } from "next";
import { PageHeader } from "@/components/app-shell/page-header";
import { EmergencyTypeForm } from "@/components/emergency-types/emergency-type-form";

export const metadata: Metadata = { title: "Nuevo Tipo de Emergencia" };

export default function NewEmergencyTypePage() {
  return (
    <>
      <PageHeader
        breadcrumbs={[
          { label: "Administración" },
          { label: "Tipos de Emergencia", href: "/main_emergencytypes" },
          { label: "Nuevo" },
        ]}
        title="Nuevo Tipo de Emergencia"
      />
      <EmergencyTypeForm />
    </>
  );
}
