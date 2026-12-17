"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import type { NavGroup } from "@/lib/navigation";

/** Marca por defecto (A-001-07); la 036 la sustituye por la de la empresa activa. */
export const DEFAULT_BRAND = "Chilasi";

function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(href.endsWith("/") ? href : `${href}/`);
}

type AppSidebarProps = {
  groups: NavGroup[];
  brand?: string;
  footer?: React.ReactNode;
};

export function AppSidebar(props: AppSidebarProps) {
  const pathname = usePathname() ?? "/";
  return <AppSidebarView {...props} pathname={pathname} />;
}

/**
 * Barra lateral sin leer la URL (A-003-07): `pathname` nulo no marca ningún ítem. Es el `fallback`
 * de `<Suspense>` en `AppShell`, para que las rutas con segmento dinámico (`/x/[id]/edit`) se
 * puedan prerenderizar con `cacheComponents`.
 */
export function AppSidebarView({
  groups,
  brand = DEFAULT_BRAND,
  footer,
  pathname,
}: AppSidebarProps & { pathname: string | null }) {
  return (
    <Sidebar aria-label="Menú principal">
      <SidebarHeader>
        <Link
          href="/"
          className="rounded-md px-2 py-1.5 text-lg font-semibold tracking-wide focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:outline-none"
        >
          {brand}
        </Link>
      </SidebarHeader>
      <SidebarContent>
        {groups.map((group) => (
          <SidebarGroup key={group.id} data-testid={`nav-group-${group.id}`}>
            {group.label ? <SidebarGroupLabel>{group.label}</SidebarGroupLabel> : null}
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => (
                  <SidebarMenuItem key={item.id}>
                    <SidebarMenuButton
                      isActive={pathname !== null && isActive(pathname, item.href)}
                      render={
                        item.external ? (
                          <a href={item.href} target="_blank" rel="noopener noreferrer" />
                        ) : (
                          <Link href={item.href} />
                        )
                      }
                    >
                      {item.label}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      {footer ? <SidebarFooter>{footer}</SidebarFooter> : null}
    </Sidebar>
  );
}
