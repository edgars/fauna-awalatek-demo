import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/app-shell/page-header";
import { EmergencyTypesList } from "@/components/emergency-types/emergency-types-list";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Tipos de Emergencia" };

// 003: lista de tipos de emergencia (grupo "Administración", solo personal, D-06).
export default function EmergencyTypesPage() {
  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Administración" }, { label: "Tipos de Emergencia" }]}
        title="Tipos de Emergencia"
        action={<Button render={<Link href="/main_emergencytypes/new" />}>Nuevo</Button>}
      />
      <EmergencyTypesList />
    </>
  );
}
