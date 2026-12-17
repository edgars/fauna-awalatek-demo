import { describe, expect, it } from "vitest";
import { EnvError, loadEnv } from "@/lib/env";

describe("Requirement: Configuración por entorno", () => {
  it("Scenario: Variable obligatoria ausente", () => {
    expect(() => loadEnv({ APP_BASE_URL: "http://localhost:3000" })).toThrowError(/DATABASE_URL/);
    try {
      loadEnv({ APP_BASE_URL: "http://localhost:3000" });
    } catch (error) {
      expect(error).toBeInstanceOf(EnvError);
      expect((error as EnvError).variables).toEqual(["DATABASE_URL"]);
    }
  });

  it("valores válidos y PORT por defecto", () => {
    expect(loadEnv({ DATABASE_URL: "file:./data/fauna.db", APP_BASE_URL: "http://localhost:3000" })).toEqual({
      DATABASE_URL: "file:./data/fauna.db",
      APP_BASE_URL: "http://localhost:3000",
      PORT: 3000,
    });
  });

  it("APP_BASE_URL inválida se nombra", () => {
    expect(() => loadEnv({ DATABASE_URL: "file:x.db", APP_BASE_URL: "no-es-url" })).toThrowError(/APP_BASE_URL/);
  });
});
