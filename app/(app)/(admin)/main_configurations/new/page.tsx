import { Suspense } from "react";
import type { Metadata } from "next";
import { PageHeader } from "@/components/app-shell/page-header";
import { LoadingState } from "@/components/states/loading-state";
import { NewConfiguration } from "../_components/guarded-forms";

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
      <Suspense fallback={<LoadingState rows={2} />}>
        <NewConfiguration />
      </Suspense>
    </>
  );
}
