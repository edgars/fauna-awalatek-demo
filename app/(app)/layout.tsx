import { Suspense } from "react";
import { AppShell } from "@/components/app-shell/app-shell";
import { LoadingState } from "@/components/states/loading-state";
import { requireUser } from "@/lib/auth/guards";
import { getNavigation } from "@/lib/navigation";

// Grupo autenticado: toda pantalla exige sesión (requireUser, D-06); sin sesión → /auth.
async function AuthenticatedShell({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <AppShell
      groups={getNavigation(user)}
      footer={
        // Enlace simple (no <Link>): un prefetch no debe cerrar la sesión.
        <a
          href="/auth/logout"
          className="rounded-md px-2 py-1.5 text-sm text-sidebar-foreground hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:outline-none"
        >
          Salir
        </a>
      }
    >
      {children}
    </AppShell>
  );
}

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <Suspense fallback={<LoadingState />}>
      <AuthenticatedShell>{children}</AuthenticatedShell>
    </Suspense>
  );
}
