import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Salida autocontenida para la imagen Docker (D-23).
  output: "standalone",
  // No reescribir AGENTS.md del repositorio (lo mantiene el pipeline).
  agentRules: false,
  cacheComponents: true,
  // D-035-03: /api/* responde con y sin barra final (caminos del legado del app móvil); las
  // pantallas conservan el 308 a la forma sin barra en proxy.ts.
  skipTrailingSlashRedirect: true,
  partialPrefetching: true,
  serverExternalPackages: ["better-sqlite3", "@prisma/adapter-better-sqlite3"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
