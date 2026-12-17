import { describe, expect, it } from "vitest";
import { getNavigation, NAV_GROUPS, NAV_ITEMS, type NavItem } from "@/lib/navigation";

const registry: NavItem[] = [
  { id: "dashboard", label: "Dashboard", href: "/", group: "operacion", order: 10 },
  { id: "main_countries", label: "Paises", href: "/main_countries", group: "administracion", order: 0, requiresStaff: true },
];

describe("Requirement: Navegación", () => {
  it("Scenario: Usuario sin rol de personal", () => {
    const groups = getNavigation({ isStaff: false, isSuperuser: false }, registry);
    expect(groups).toHaveLength(1);
    expect(groups[0].id).toBe("operacion");
    expect(groups[0].items.map((i) => i.label)).toEqual(["Dashboard"]);
  });

  it("Scenario: Usuario de personal", () => {
    const groups = getNavigation({ isStaff: true, isSuperuser: false }, registry);
    expect(groups.map((g) => g.id)).toEqual(["operacion", "administracion"]);
    expect(groups[1].label).toBe("Administración");
    expect(groups[1].items.map((i) => i.label)).toEqual(["Paises"]);
  });

  it("superusuario ve Administración; usuario nulo no", () => {
    expect(getNavigation({ isStaff: false, isSuperuser: true }, registry).map((g) => g.id)).toContain("administracion");
    expect(getNavigation(null, registry).map((g) => g.id)).toEqual(["operacion"]);
  });

  it("Scenario: Registro vacío (getNavigation)", () => {
    expect(getNavigation({ isStaff: true, isSuperuser: true }, [])).toEqual([]);
  });

  it("orden: operación por order, administración por rótulo en español", () => {
    const items: NavItem[] = [
      { id: "b", label: "Registrar", href: "/public/x/", group: "operacion", order: 40, external: true },
      { id: "a", label: "Dashboard", href: "/", group: "operacion", order: 10 },
      { id: "z", label: "Zonas", href: "/zones_zones", group: "administracion", order: 0, requiresStaff: true },
      { id: "e", label: "Ámbitos", href: "/x", group: "administracion", order: 0, requiresStaff: true },
      { id: "c", label: "Ciudades", href: "/main_cities", group: "administracion", order: 0, requiresStaff: true },
    ];
    const groups = getNavigation({ isStaff: true, isSuperuser: false }, items);
    expect(groups[0].items.map((i) => i.label)).toEqual(["Dashboard", "Registrar"]);
    expect(groups[1].items.map((i) => i.label)).toEqual(["Ámbitos", "Ciudades", "Zonas"]);
  });

  it("registro sin ítems prohibidos; ids únicos y Administración siempre requiresStaff", () => {
    expect(new Set(NAV_ITEMS.map((i) => i.id)).size).toBe(NAV_ITEMS.length);
    expect(NAV_ITEMS.filter((i) => i.group === "administracion" && !i.requiresStaff)).toEqual([]);
    expect(NAV_GROUPS.map((g) => g.label)).toEqual([null, "Administración"]);
    const forbidden = ["Reportes", "Products", "Configuración", "Perfil"];
    expect(NAV_ITEMS.filter((i) => forbidden.includes(i.label))).toEqual([]);
  });
});
