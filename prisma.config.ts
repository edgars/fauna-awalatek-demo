import "dotenv/config";
import { defineConfig } from "prisma/config";

// La URL de la base sale siempre de DATABASE_URL (lib/env.ts la valida al arrancar la app).
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env["DATABASE_URL"] ?? "",
  },
});
