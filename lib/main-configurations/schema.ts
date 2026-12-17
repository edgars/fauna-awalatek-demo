import { z } from "@/lib/zod";

// Validación de `main_configuration` (A-002-02): `key` y `value` obligatorios, hasta 200.
export const CONFIGURATION_MAX_LENGTH = 200;

const REQUIRED = "Este campo es obligatorio.";
const TOO_LONG = `Asegúrese de que este campo no tenga más de ${CONFIGURATION_MAX_LENGTH} caracteres.`;

const text = z
  .string({ error: REQUIRED })
  .trim()
  .min(1, { error: REQUIRED })
  .max(CONFIGURATION_MAX_LENGTH, { error: TOO_LONG });

export const configurationSchema = z.object({ key: text, value: text });

export type ConfigurationInput = z.infer<typeof configurationSchema>;
export type Configuration = { id: number } & ConfigurationInput;

export const configurationSelect = { id: true, key: true, value: true } as const;
export const publicConfigurationSelect = { key: true, value: true } as const;

/** Mensaje del formulario (misma regla que la API). */
export function validateConfigurationText(value: unknown): string | undefined {
  const text = typeof value === "string" ? value.trim() : "";
  if (!text) return REQUIRED;
  if (text.length > CONFIGURATION_MAX_LENGTH) return TOO_LONG;
  return undefined;
}
