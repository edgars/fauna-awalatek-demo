import { describe, expect, it } from "vitest";
import { getNavigation } from "@/lib/navigation";

describe("Requirement: Navegación de configuraciones", () => {
  it("Scenario: Ítem visible solo para personal", () => {
    const plain = getNavigation({ isStaff: false, isSuperuser: false });
    expect(plain.flatMap((g) => g.items).map((i) => i.label)).not.toContain("Configuraciones");
    const staff = getNavigation({ isStaff: true, isSuperuser: false });
    const admin = staff.find((g) => g.id === "administracion");
    expect(admin?.label).toBe("Administración");
    expect(admin?.items).toContainEqual(
      expect.objectContaining({ label: "Configuraciones", href: "/main_configurations", requiresStaff: true }),
    );
  });
});
