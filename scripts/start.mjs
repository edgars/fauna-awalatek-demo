// Arranque de producción (npm run start y contenedor):
// 1. valida la configuración por entorno y falla nombrando la variable ausente;
// 2. aplica `prisma migrate deploy` antes de servir;
// 3. sirve siempre. Si la base no se pudo abrir o migrar (cualquier fallo, incluida una
//    migración fallida registrada con la base abierta), marca DB_UNAVAILABLE=1: el proxy
//    responde 503 en las rutas normales y GET /api/health responde 503 (spec app-shell ›
//    "Base de datos inaccesible"), en vez de dejar el puerto cerrado.
// Uso: node scripts/start.mjs            → next start
//      node scripts/start.mjs standalone → node server.js (imagen Docker)
import { spawn, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";

if (existsSync(".env")) process.loadEnvFile(".env");

try {
  const { loadEnv } = await import("../lib/env.ts");
  loadEnv();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}

const prisma = path.join("node_modules", ".bin", "prisma");
const migrate = spawnSync(prisma, ["migrate", "deploy"], {
  stdio: "inherit",
  env: { ...process.env, PRISMA_HIDE_UPDATE_MESSAGE: "1" },
});
const env = { ...process.env };
if (migrate.status !== 0) {
  console.error(
    "[start] no se pudieron aplicar las migraciones (base inaccesible o migración fallida); " +
      "la app arranca en modo degradado: /api/health y las demás rutas responden 503.",
  );
  env.DB_UNAVAILABLE = "1";
} else {
  delete env.DB_UNAVAILABLE;
}

const standalone = process.argv[2] === "standalone";
const [command, args] = standalone
  ? [process.execPath, ["server.js"]]
  : [path.join("node_modules", ".bin", "next"), ["start"]];
const server = spawn(command, args, { stdio: "inherit", env });
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => server.kill(signal));
}
server.on("exit", (code, signal) => process.exit(code ?? (signal ? 1 : 0)));
