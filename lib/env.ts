import { z } from "zod";

// Configuración por entorno (spec app-shell › Configuración por entorno).
// Cada change añade aquí sus variables y las documenta en `.env.example`.
const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  APP_BASE_URL: z.url(),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  // 035: secreto de firma de los JWT (HS256), mínimo 32 caracteres.
  AUTH_SECRET: z.string().min(32),
  // 035: duración de la sesión web en segundos (14 días, valor por defecto de Django).
  SESSION_TTL: z.coerce.number().int().positive().default(1209600),
  // 035: duración del access y del refresh JWT en segundos (simplejwt del legado: 5 min / 1 día).
  JWT_ACCESS_TTL: z.coerce.number().int().positive().default(300),
  JWT_REFRESH_TTL: z.coerce.number().int().positive().default(86400),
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

export type AuthEnv = Pick<Env, "AUTH_SECRET" | "SESSION_TTL" | "JWT_ACCESS_TTL" | "JWT_REFRESH_TTL">;

/** Variables de autenticación (035); falla nombrando la variable ausente o inválida. */
export function authEnv(source: Record<string, string | undefined> = process.env): AuthEnv {
  const schema = envSchema.pick({ AUTH_SECRET: true, SESSION_TTL: true, JWT_ACCESS_TTL: true, JWT_REFRESH_TTL: true });
  const cleaned = Object.fromEntries(
    Object.entries({
      AUTH_SECRET: source.AUTH_SECRET,
      SESSION_TTL: source.SESSION_TTL,
      JWT_ACCESS_TTL: source.JWT_ACCESS_TTL,
      JWT_REFRESH_TTL: source.JWT_REFRESH_TTL,
    }).filter(([, value]) => value !== undefined && value !== ""),
  );
  const result = schema.safeParse(cleaned);
  if (!result.success) {
    throw new EnvError([...new Set(result.error.issues.map((issue) => String(issue.path[0])))]);
  }
  return result.data;
}
