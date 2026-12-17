import type { z } from "zod";

/**
 * D-001-01: la edición es `PATCH /:id` con solo los campos cambiados. El esquema de alta de la
 * change se vuelve parcial y estricto: acepta solo las claves enviadas y rechaza las desconocidas.
 * Las claves ausentes nunca se rellenan con el `default` del esquema de alta.
 */
export function parsePatch<S extends z.ZodObject>(
  schema: S,
  body: unknown,
): Partial<z.output<S>> {
  const parsed = schema.partial().strict().parse(body) as Record<string, unknown>;
  const sent = new Set(typeof body === "object" && body !== null ? Object.keys(body) : []);
  return Object.fromEntries(Object.entries(parsed).filter(([key]) => sent.has(key))) as Partial<z.output<S>>;
}
