import { describe, expect, it } from "vitest";
import { EnvError, loadEnv } from "@/lib/env";

describe("Requirement: Configuración por entorno", () => {
  it("Scenario: Variable obligatoria ausente", () => {
    const secret = "s".repeat(32);
    expect(() => loadEnv({ APP_BASE_URL: "http://localhost:3000", AUTH_SECRET: secret })).toThrowError(/DATABASE_URL/);
    try {
      loadEnv({ APP_BASE_URL: "http://localhost:3000", AUTH_SECRET: secret });
    } catch (error) {
      expect(error).toBeInstanceOf(EnvError);
      expect((error as EnvError).variables).toEqual(["DATABASE_URL"]);
    }
  });

  it("valores válidos y PORT por defecto", () => {
    const secret = "s".repeat(32);
    expect(
      loadEnv({ DATABASE_URL: "file:./data/fauna.db", APP_BASE_URL: "http://localhost:3000", AUTH_SECRET: secret }),
    ).toEqual({
      DATABASE_URL: "file:./data/fauna.db",
      APP_BASE_URL: "http://localhost:3000",
      PORT: 3000,
      AUTH_SECRET: secret,
      SESSION_TTL: 1209600,
      JWT_ACCESS_TTL: 300,
      JWT_REFRESH_TTL: 86400,
    });
  });

  it("APP_BASE_URL inválida se nombra", () => {
    expect(() => loadEnv({ DATABASE_URL: "file:x.db", APP_BASE_URL: "no-es-url", AUTH_SECRET: "s".repeat(32) })).toThrowError(/APP_BASE_URL/);
  });
});

describe("Variables de autenticación (035)", () => {
  it("sin AUTH_SECRET el error nombra la variable", () => {
    try {
      loadEnv({ DATABASE_URL: "file:x.db", APP_BASE_URL: "http://localhost:3000" });
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(EnvError);
      expect((error as EnvError).variables).toEqual(["AUTH_SECRET"]);
      expect((error as Error).message).toMatch(/AUTH_SECRET/);
    }
  });

  it("AUTH_SECRET con menos de 32 caracteres se rechaza", () => {
    expect(() =>
      loadEnv({ DATABASE_URL: "file:x.db", APP_BASE_URL: "http://localhost:3000", AUTH_SECRET: "corto" }),
    ).toThrowError(/AUTH_SECRET/);
  });
});
