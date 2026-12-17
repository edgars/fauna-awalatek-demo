// Registro de navegación (D-06). Cada change añade su ítem en NAV_ITEMS: una línea nueva en su
// grupo, sin reordenar las demás. Sin ítems "Reportes", "Products", "Configuración" ni "Perfil"
// (marcadores ocultos o enlaces `#` del legado, A-07).
export type NavGroupId = "operacion" | "administracion";

export type NavItem = {
  /** Estable, p. ej. "dashboard", "main_countries". */
  id: string;
  /** Español, verbose_name del legado (A-10). */
  label: string;
  href: string;
  group: NavGroupId;
  /** Operación: 10 Dashboard, 20 Geovisor, 30 Emergencias, 40 Registrar. */
  order: number;
  /** Abre en pestaña nueva (Registrar). */
  external?: boolean;
  /** `true` en todo el grupo "administracion". */
  requiresStaff?: boolean;
};

export const NAV_GROUPS = [
  { id: "operacion", label: null },
  { id: "administracion", label: "Administración" },
] as const satisfies ReadonlyArray<{ id: NavGroupId; label: string | null }>;

export const NAV_ITEMS: NavItem[] = [
  { id: "main_emergencytypes", label: "Tipos de Emergencia", href: "/main_emergencytypes", group: "administracion", order: 0, requiresStaff: true },
];

export type NavUser = { isStaff: boolean; isSuperuser: boolean } | null;

export type NavGroup = { id: NavGroupId; label: string | null; items: NavItem[] };

function canSee(item: NavItem, user: NavUser): boolean {
  if (!item.requiresStaff) return true;
  return Boolean(user && (user.isStaff || user.isSuperuser));
}

/**
 * Grupos visibles para el usuario: operación por `order`, administración por rótulo
 * (`localeCompare("es")`); ítems `requiresStaff` solo para `isStaff`/`isSuperuser`;
 * grupos sin ítems visibles se omiten.
 */
export function getNavigation(user: NavUser, items: readonly NavItem[] = NAV_ITEMS): NavGroup[] {
  return NAV_GROUPS.map((group) => {
    const visible = items.filter((item) => item.group === group.id && canSee(item, user));
    visible.sort((a, b) =>
      group.id === "operacion"
        ? a.order - b.order || a.label.localeCompare(b.label, "es")
        : a.label.localeCompare(b.label, "es"),
    );
    return { id: group.id, label: group.label, items: visible };
  }).filter((group) => group.items.length > 0);
}
