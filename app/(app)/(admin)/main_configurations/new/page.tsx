import type { Metadata } from "next";
import { PageHeader } from "@/components/app-shell/page-header";
import { ConfigurationForm } from "../_components/configuration-form";

export const metadata: Metadata = { title: "Nueva configuración" };

export default function NewConfigurationPage() {
  return (
    <>
      <PageHeader
        breadcrumbs={[
          { label: "Administración" },
          { label: "Configuraciones", href: "/main_configurations" },
          { label: "Nueva configuración" },
        ]}
        title="Nueva configuración"
      />
      <ConfigurationForm />
    </>
  );
}
