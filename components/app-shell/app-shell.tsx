import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import type { NavGroup } from "@/lib/navigation";
import { Suspense } from "react";
import { AppSidebar, AppSidebarView } from "./app-sidebar";

/** Layout común de toda pantalla autenticada: barra lateral + cabecera + contenido. */
export function AppShell({ groups, children }: { groups: NavGroup[]; children: React.ReactNode }) {
  return (
    <SidebarProvider>
      {/* A-003-07: la URL se lee dentro de <Suspense>; sin ella las rutas dinámicas no prerenderizan. */}
      <Suspense fallback={<AppSidebarView groups={groups} pathname={null} />}>
        <AppSidebar groups={groups} />
      </Suspense>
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
