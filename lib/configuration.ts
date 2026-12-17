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
  const trimmed = value.trim();
  // TODO(review): D-002-03 valor no entero vale 50 (el legado fallaba con ValueError en `int()`).
  if (!/^-?\d+$/.test(trimmed)) return DEFAULT_PROXIMITY_DISTANCE;
  return Number.parseInt(trimmed, 10);
}
