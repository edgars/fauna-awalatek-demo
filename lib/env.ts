import { z } from "zod";

// Configuración por entorno (spec app-shell › Configuración por entorno).
// Cada change añade aquí sus variables y las documenta en `.env.example`.
export const DEFAULT_MEDIA_ROOT = "./data/media";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  APP_BASE_URL: z.url(),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  // 003 (D-003-01): carpeta de archivos subidos, servida en /media/.
  MEDIA_ROOT: z.string().min(1).default(DEFAULT_MEDIA_ROOT),
});

export type Env = z.infer<typeof envSchema>;

export class EnvError extends Error {
  readonly variables: string[];

  constructor(variables: string[]) {
    super(
      `Configuración inválida: revise la(s) variable(s) de entorno ${variables.join(", ")} (ver .env.example).`,
    );
    this.name = "EnvError";
    this.variables = variables;
  }
}

/** Valida las variables de entorno; falla nombrando cada variable ausente o inválida. */
export function loadEnv(source: Record<string, string | undefined> = process.env): Env {
  const cleaned = Object.fromEntries(
    Object.entries(source).filter(([, value]) => value !== undefined && value !== ""),
  );
  const result = envSchema.safeParse(cleaned);
  if (!result.success) {
    const names = [...new Set(result.error.issues.map((issue) => String(issue.path[0])))];
    throw new EnvError(names);
  }
  return result.data;
}

/** Origen (`protocolo://host:puerto`) de APP_BASE_URL. */
export function appOrigin(source: Record<string, string | undefined> = process.env): string {
  const result = envSchema.pick({ APP_BASE_URL: true }).safeParse({ APP_BASE_URL: source.APP_BASE_URL });
  if (!result.success) throw new EnvError(["APP_BASE_URL"]);
  return new URL(result.data.APP_BASE_URL).origin;
}
