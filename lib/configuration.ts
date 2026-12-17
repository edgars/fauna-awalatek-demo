import { getDb } from "@/lib/db";

// Lector de las claves de `main_configuration` que usa la validación de reportes (D-17).
// Lo usan 007 (zona) y 033/041/045 (RK-4849c09b7399). El legado lo hace en
// `maps/models.py` `ZoneMap.is_within_zone_or_near_lines`.

export const ONLY_EMERGENCIES_WITHIN_ZONE = "ONLY_EMERGENCIES_WITHIN_ZONE";
export const PROXIMITY_DISTANCE = "PROXIMITY_DISTANCE";
/** Metros; el legado usa 50 cuando la clave no existe. */
export const DEFAULT_PROXIMITY_DISTANCE = 50;

/** Valor (`value`) de la clave exacta, o `null` si no existe. */
export async function getConfigurationValue(key: string): Promise<string | null> {
  // TODO(review): D-002-02 sin unicidad en `key` (como el legado); con clave repetida se usa la
  // fila de menor `id` (el legado lanzaba MultipleObjectsReturned).
  const row = await getDb().mainConfiguration.findFirst({
    where: { key },
    orderBy: { id: "asc" },
    select: { value: true },
  });
  return row ? row.value : null;
}

/** `false` solo si `ONLY_EMERGENCIES_WITHIN_ZONE` vale exactamente `"OFF"`. */
export async function isZoneRestrictionEnabled(): Promise<boolean> {
  const value = await getConfigurationValue(ONLY_EMERGENCIES_WITHIN_ZONE);
  // TODO(review): D-17 comportamiento ON/OFF: el legado comparaba `config.values` (campo
  // inexistente) y fallaba con la clave presente; aquí se lee `value` y solo "OFF" desactiva.
  return value !== "OFF";
}

/** `PROXIMITY_DISTANCE` en metros; ausente o no entero → 50. */
export async function getProximityDistanceMeters(): Promise<number> {
  const value = await getConfigurationValue(PROXIMITY_DISTANCE);
  if (value === null) return DEFAULT_PROXIMITY_DISTANCE;
  const meters = parsePythonInt(value);
  // TODO(review): D-002-03 valor que `int()` rechaza vale 50 (el legado fallaba con ValueError).
  return meters ?? DEFAULT_PROXIMITY_DISTANCE;
}

// Los extremos que quita `int()` son exactamente la propiedad Unicode White_Space (U+0085 sí;
// U+FEFF y U+001C..U+001F no), distinta de `String.trim()`.
const PYTHON_INT = /^\p{White_Space}*([+-]?)(\p{Nd}+(?:_\p{Nd}+)*)\p{White_Space}*$/u;
const DECIMAL_DIGIT = /^\p{Nd}$/u;

/** Valor de un dígito decimal Unicode: los `Nd` vienen en bloques contiguos de 10 (0 a 9). */
function digitValue(char: string): number {
  const code = char.codePointAt(0)!;
  let start = code;
  while (DECIMAL_DIGIT.test(String.fromCodePoint(start - 1))) start -= 1;
  return (code - start) % 10;
}

/**
 * A-002-08: misma sintaxis que `int(str)` de Python en `maps/models.py` del legado (espacios en
 * los extremos, signo opcional, dígitos decimales con `_` simple entre ellos); `null` si la rechaza.
 */
export function parsePythonInt(text: string): number | null {
  const match = PYTHON_INT.exec(text);
  if (!match) return null;
  let result = 0;
  for (const char of match[2]) {
    if (char !== "_") result = result * 10 + digitValue(char);
  }
  return match[1] === "-" ? -result : result;
}
