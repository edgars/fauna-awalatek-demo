// Valida la configuración por entorno antes de migrar y servir (npm run start y contenedor).
// Usa la misma validación de la app (lib/env.ts) y falla nombrando la variable ausente.
import { existsSync } from "node:fs";

if (existsSync(".env")) {
  process.loadEnvFile(".env");
}

try {
  const { loadEnv } = await import("../lib/env.ts");
  loadEnv();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
