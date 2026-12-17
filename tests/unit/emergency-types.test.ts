import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  defaultMarkerUrl,
  emergencyTypeSchema,
  MARKER_COLORS,
  markerUrl,
  validateArea,
  validateMarkerColor,
  validateName,
} from "@/lib/emergency-types";
import { getNavigation, NAV_ITEMS } from "@/lib/navigation";

const ROOT = path.resolve(__dirname, "../..");

describe("Requirement: URLs de marcador", () => {
  it("Scenario: Marcador por defecto", () => {
    process.env.APP_BASE_URL = "http://localhost:3000";
    expect(defaultMarkerUrl({ markerColor: "orange" })).toBe("http://localhost:3000/static/images/markers/orange.png");
    // La imagen existe en public/ (la sirve Next en /static/images/markers/orange.png; e2e lo pide por HTTP).
    const png = readFileSync(path.join(ROOT, "public/static/images/markers/orange.png"));
    expect([...png.subarray(0, 8)]).toEqual([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  });

  it("markerUrl: /media/<market> o null sin imagen (A-003-01)", () => {
    expect(markerUrl({ market: "emergencies/7/pin.png" })).toBe("/media/emergencies/7/pin.png");
    expect(markerUrl({ market: "" })).toBeNull();
  });

  it("las 7 imágenes por defecto existen y son PNG (D-003-03)", () => {
    expect(MARKER_COLORS.map((c) => c.value)).toEqual(["blue", "green", "orange", "purple", "red", "sky", "yellow"]);
    for (const { value } of MARKER_COLORS) {
      const png = readFileSync(path.join(ROOT, `public/static/images/markers/${value}.png`));
      expect(png.subarray(1, 4).toString("ascii")).toBe("PNG");
      expect(png.readUInt32BE(16)).toBe(48);
      expect(png.readUInt32BE(20)).toBe(48);
    }
  });
});

describe("Mensajes de validación del legado (design.md)", () => {
  it("nombre obligatorio y máximo 200", () => {
    expect(validateName("")).toBe("Este campo es obligatorio.");
    expect(validateName("   ")).toBe("Este campo es obligatorio.");
    expect(validateName("a".repeat(200))).toBeUndefined();
    expect(validateName("a".repeat(201))).toBe("Asegúrese de que este valor tenga como máximo 200 caracteres (tiene 201).");
  });

  it("áreas enteras de 32 bits", () => {
    expect(validateArea("")).toBe("Este campo es obligatorio.");
    expect(validateArea("1.5")).toBe("Introduzca un número entero.");
    expect(validateArea(1.5)).toBe("Introduzca un número entero.");
    expect(validateArea("abc")).toBe("Introduzca un número entero.");
    expect(validateArea("2147483648")).toBe("Asegúrese de que este valor es menor o igual a 2147483647.");
    expect(validateArea("-2147483649")).toBe("Asegúrese de que este valor es mayor o igual a -2147483648.");
    expect(validateArea("-2147483648")).toBeUndefined();
    expect(validateArea(50)).toBeUndefined();
  });

  it("color fuera de la lista y rótulos en español (D-003-04)", () => {
    expect(validateMarkerColor("black")).toBe("Escoja una opción válida. black no es una de las opciones disponibles.");
    expect(validateMarkerColor("orange")).toBeUndefined();
    expect(MARKER_COLORS.map((c) => c.label)).toEqual(["Azul", "Verde", "Naranja", "Morado", "Rojo", "Celeste", "Amarillo"]);
  });

  it("alta: color ausente → red; áreas como texto del multipart → números", () => {
    expect(emergencyTypeSchema.parse({ name: " Derrame ", area1: "0", area2: "5", area3: "-1" })).toEqual({
      name: "Derrame",
      markerColor: "red",
      area1: 0,
      area2: 5,
      area3: -1,
    });
  });
});

describe("Navegación (003)", () => {
  it("ítem Tipos de Emergencia solo para el personal", () => {
    const item = NAV_ITEMS.find((i) => i.id === "main_emergencytypes");
    expect(item).toEqual({
      id: "main_emergencytypes",
      label: "Tipos de Emergencia",
      href: "/main_emergencytypes",
      group: "administracion",
      order: 0,
      requiresStaff: true,
    });
    const labels = (user: Parameters<typeof getNavigation>[0]) =>
      getNavigation(user).flatMap((g) => g.items.map((i) => i.label));
    expect(labels({ isStaff: true, isSuperuser: false })).toContain("Tipos de Emergencia");
    expect(labels({ isStaff: false, isSuperuser: true })).toContain("Tipos de Emergencia");
    expect(labels({ isStaff: false, isSuperuser: false })).not.toContain("Tipos de Emergencia");
    expect(labels(null)).not.toContain("Tipos de Emergencia");
  });
});
