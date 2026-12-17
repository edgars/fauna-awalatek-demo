import type { Metadata } from "next";
import { PageHeader } from "@/components/app-shell/page-header";

export const metadata: Metadata = { title: "Inicio" };

// "Inicio" provisional; la 042 lo sustituye por el Dashboard del legado (A-001-09).
export default function HomePage() {
  return (
    <>
      <PageHeader breadcrumbs={[{ label: "Inicio" }]} title="Inicio" />
      <p className="text-muted-foreground">Bienvenido a Chilasi.</p>
    </>
  );
}
