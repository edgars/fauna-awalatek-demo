// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { AppSidebar } from "@/components/app-shell/app-sidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import { getNavigation, type NavItem } from "@/lib/navigation";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));

function renderSidebar(items: NavItem[]) {
  return render(
    <SidebarProvider>
      <AppSidebar groups={getNavigation({ isStaff: true, isSuperuser: false }, items)} />
    </SidebarProvider>,
  );
}

describe("Requirement: Navegación (barra lateral)", () => {
  it("Scenario: Registro vacío", () => {
    const { container } = renderSidebar([]);
    expect(screen.getByText("Chilasi")).toBeInTheDocument();
    expect(container.querySelectorAll('[data-testid^="nav-group-"]')).toHaveLength(0);
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
  });

  it("muestra los grupos con su rótulo", () => {
    renderSidebar([
      { id: "dashboard", label: "Dashboard", href: "/", group: "operacion", order: 10 },
      { id: "main_countries", label: "Paises", href: "/main_countries", group: "administracion", order: 0, requiresStaff: true },
    ]);
    expect(screen.getByRole("link", { name: "Dashboard" })).toHaveAttribute("href", "/");
    expect(screen.getByText("Administración")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Paises" })).toHaveAttribute("href", "/main_countries");
  });
});
