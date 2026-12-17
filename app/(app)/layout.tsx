import { AppShell } from "@/components/app-shell/app-shell";
import { getNavigation } from "@/lib/navigation";

// Grupo autenticado: la 035 pone aquí requireUser() y pasa el usuario a getNavigation.
export default function AppLayout({ children }: LayoutProps<"/">) {
  return <AppShell groups={getNavigation(null)}>{children}</AppShell>;
}
