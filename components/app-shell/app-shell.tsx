import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import type { NavGroup } from "@/lib/navigation";
import { AppSidebar } from "./app-sidebar";

/** Layout común de toda pantalla autenticada: barra lateral + cabecera + contenido. */
export function AppShell({
  groups,
  footer,
  children,
}: {
  groups: NavGroup[];
  /** Pie de la barra lateral (035: enlace "Salir"). */
  footer?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <AppSidebar groups={groups} footer={footer} />
      <SidebarInset className="min-w-0">
        <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 h-4 self-center" />
        </header>
        <main id="contenido" className="flex min-w-0 flex-1 flex-col gap-4 p-4 md:p-6">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
