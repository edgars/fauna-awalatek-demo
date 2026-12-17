import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// D-001-03: Vitest para unitarias, de componente (jsdom, por archivo) y de API (sqlite descartable).
export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./", import.meta.url)) },
  },
  oxc: { jsx: { runtime: "automatic" } },
  test: {
    include: ["tests/{unit,api,components}/**/*.test.{ts,tsx}"],
    environment: "node",
    setupFiles: ["tests/helpers/setup.ts"],
    pool: "forks",
    testTimeout: 30_000,
    hookTimeout: 60_000,
  },
});
