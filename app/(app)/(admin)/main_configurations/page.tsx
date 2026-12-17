import type { Metadata } from "next";
import Link from "next/link";
import { PlusIcon } from "lucide-react";
import { PageHeader } from "@/components/app-shell/page-header";
import { buttonVariants } from "@/components/ui/button";
import { ConfigurationList } from "./_components/configuration-list";

export const metadata: Metadata = { title: "Configuraciones" };

export default function MainConfigurationsPage() {
  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Administración" }, { label: "Configuraciones" }]}
        title="Configuraciones"
        action={
          <Link href="/main_configurations/new" className={buttonVariants()}>
            <PlusIcon />
            Nuevo
          </Link>
        }
      />
      <ConfigurationList />
    </>
  );
}
