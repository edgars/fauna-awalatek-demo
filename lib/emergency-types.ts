import { z } from "@/lib/zod";
import { appOrigin } from "@/lib/env";
import { mediaUrl } from "@/lib/media-url";

// Tipos de emergencia (003). Sin dependencias de Node: lo usan la API y las pantallas.

/** Colores del marcador: valor del legado → rótulo en español (D-003-04), en este orden. */
export const MARKER_COLORS = [
  { value: "blue", label: "Azul" },
  { value: "green", label: "Verde" },
  { value: "orange", label: "Naranja" },
  { value: "purple", label: "Morado" },
  { value: "red", label: "Rojo" },
  { value: "sky", label: "Celeste" },
  { value: "yellow", label: "Amarillo" },
] as const;

export type MarkerColor = (typeof MARKER_COLORS)[number]["value"];
export const MARKER_COLOR_VALUES = MARKER_COLORS.map((c) => c.value) as MarkerColor[];
export const DEFAULT_MARKER_COLOR: MarkerColor = "red";

export const NAME_MAX = 200;
export const INT_MIN = -2147483648;
export const INT_MAX = 2147483647;

// Mensajes del Django (es) del legado (design.md › Mensajes de validación).
export const REQUIRED_MESSAGE = "Este campo es obligatorio.";
export const INTEGER_MESSAGE = "Introduzca un número entero.";

/** Tipo de emergencia tal como lo guarda la tabla `main_emergencytypes`. */
export type EmergencyTypeRecord = {
  id: number;
  name: string;
  icon: string;
  market: string;
  markerColor: string;
  area1: number;
  area2: number;
  area3: number;
};

/** Representación de la API de pantalla. */
export type EmergencyTypeDto = EmergencyTypeRecord & { iconUrl: string | null; marketUrl: string | null };

/** Representación de la API pública del legado (A-003-01): exactamente estos campos. */
export type PublicEmergencyType = {
  id: number;
  name: string;
  icon: string | null;
  market: string | null;
  area_1: number;
  area_2: number;
  area_3: number;
};

export const AREA_FIELDS = ["area1", "area2", "area3"] as const;
export type AreaField = (typeof AREA_FIELDS)[number];

export const FIELD_LABELS = {
  name: "Nombre",
  icon: "Icono",
  market: "Marcador",
  markerColor: "Color del marcador",
  area1: "Area de Incidencia 1",
  area2: "Area de Incidencia 2",
  area3: "Area de Incidencia 3",
} as const;

// --- Validadores compartidos por el formulario y el servidor (el servidor manda) ---

function isBlank(value: unknown): boolean {
  return value === undefined || value === null || (typeof value === "string" && value.trim() === "");
}

/** Nombre: obligatorio (sin espacios, como `CharField.strip`), máx. 200. */
export function validateName(value: unknown): string | undefined {
  if (isBlank(value)) return REQUIRED_MESSAGE;
  if (typeof value !== "string") return REQUIRED_MESSAGE;
  const length = value.trim().length;
  if (length > NAME_MAX) {
    return `Asegúrese de que este valor tenga como máximo ${NAME_MAX} caracteres (tiene ${length}).`;
  }
  return undefined;
}

/** Entero de 32 bits (`IntegerField`): obligatorio, entero y en rango. */
export function parseArea(value: unknown): { value: number } | { error: string } {
  if (isBlank(value)) return { error: REQUIRED_MESSAGE };
  let number: number;
  if (typeof value === "number") {
    if (!Number.isInteger(value)) return { error: INTEGER_MESSAGE };
    number = value;
  } else if (typeof value === "string" && /^[+-]?\d+$/.test(value.trim())) {
    number = Number(value.trim());
  } else {
    return { error: INTEGER_MESSAGE };
  }
  if (number > INT_MAX) return { error: `Asegúrese de que este valor es menor o igual a ${INT_MAX}.` };
  if (number < INT_MIN) return { error: `Asegúrese de que este valor es mayor o igual a ${INT_MIN}.` };
  return { value: number };
}

export function validateArea(value: unknown): string | undefined {
  const result = parseArea(value);
  return "error" in result ? result.error : undefined;
}

export function validateMarkerColor(value: unknown): string | undefined {
  if (isBlank(value)) return REQUIRED_MESSAGE;
  if (typeof value !== "string" || !(MARKER_COLOR_VALUES as string[]).includes(value)) {
    return `Escoja una opción válida. ${String(value)} no es una de las opciones disponibles.`;
  }
  return undefined;
}

// --- Esquemas zod (servidor) ---

const nameField = z.unknown().optional().transform((value, ctx) => {
  const message = validateName(value);
  if (message) {
    ctx.addIssue({ code: "custom", message });
    return z.NEVER;
  }
  return (value as string).trim();
});

const areaField = z.unknown().optional().transform((value, ctx) => {
  const result = parseArea(value);
  if ("error" in result) {
    ctx.addIssue({ code: "custom", message: result.error });
    return z.NEVER;
  }
  return result.value;
});

const markerColorField = z.unknown().optional().transform((value, ctx) => {
  const message = validateMarkerColor(value);
  if (message) {
    ctx.addIssue({ code: "custom", message });
    return z.NEVER;
  }
  return value as MarkerColor;
});

/**
 * Campos de texto del alta (los archivos `icon`/`market` se validan aparte, `lib/media.ts`).
 * `markerColor` ausente → `red`; las áreas son obligatorias como en el admin.
 */
export const emergencyTypeSchema = z
  .object({
    name: nameField,
    markerColor: z.unknown().optional().transform((value, ctx) => {
      if (value === undefined) return DEFAULT_MARKER_COLOR;
      const message = validateMarkerColor(value);
      if (message) {
        ctx.addIssue({ code: "custom", message });
        return z.NEVER;
      }
      return value as MarkerColor;
    }),
    area1: areaField,
    area2: areaField,
    area3: areaField,
  })
  .strict();

/** Edición (`PATCH`): mismas reglas, sin `default` (lo aplica `parsePatch`). */
export const emergencyTypePatchSchema = z
  .object({ name: nameField, markerColor: markerColorField, area1: areaField, area2: areaField, area3: areaField })
  .strict();

// --- URLs ---

/** Ruta de la imagen por defecto del color (`STATIC_URL + images/markers/<color>.png`). */
export function defaultMarkerPath(markerColor: string): string {
  return `/static/images/markers/${encodeURIComponent(markerColor)}.png`;
}

/** `market.url` del legado: `/media/<market>`, o `null` sin imagen (A-003-01). */
export function markerUrl(type: Pick<EmergencyTypeRecord, "market">): string | null {
  return mediaUrl(type.market);
}

/** `default_marker_url` del legado: origen de `APP_BASE_URL` + imagen por defecto del color. */
export function defaultMarkerUrl(type: Pick<EmergencyTypeRecord, "markerColor">): string {
  return `${appOrigin()}${defaultMarkerPath(type.markerColor)}`;
}

export function toDto(record: EmergencyTypeRecord): EmergencyTypeDto {
  return {
    id: record.id,
    name: record.name,
    icon: record.icon,
    market: record.market,
    markerColor: record.markerColor,
    area1: record.area1,
    area2: record.area2,
    area3: record.area3,
    iconUrl: mediaUrl(record.icon),
    marketUrl: mediaUrl(record.market),
  };
}

export function markerColorLabel(value: string): string {
  return MARKER_COLORS.find((c) => c.value === value)?.label ?? value;
}
