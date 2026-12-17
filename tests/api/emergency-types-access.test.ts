import { existsSync } from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getNavigation } from "@/lib/navigation";
import { file, PNG_BYTES } from "../helpers/images";
import { BASE, createEmergencyEnv, multipart, type EmergencyEnv } from "../helpers/emergency-types";

// D-06, D-003-05: la API de pantalla es solo para el personal. La guarda viene de la 035
// (`lib/auth/guards.ts`). Mientras no esté juntada estas pruebas se saltan; tras el merge con la
// 035 corren y fallan hasta que cada handler llame a la guarda (TODO(035) en los handlers).
const GUARDS = path.resolve(__dirname, "../../lib/auth/guards.ts");
const hasGuards = existsSync(GUARDS);

let env: EmergencyEnv;

beforeEach(() => {
  env = createEmergencyEnv();
});

afterEach(async () => {
  vi.doUnmock("@/lib/auth/guards");
  vi.resetModules();
  await env.cleanupAll();
});

describe("Requirement: Acceso de personal", () => {
  it("Scenario: Usuario sin rol de personal (navegación)", () => {
    const labels = getNavigation({ isStaff: false, isSuperuser: false }).flatMap((g) => g.items.map((i) => i.label));
    expect(labels).not.toContain("Tipos de Emergencia");
  });

  describe.skipIf(!hasGuards)("API (con lib/auth/guards.ts de la 035)", () => {
    it("Scenario: Usuario sin rol de personal", async () => {
      // La guarda de la 035 resuelve el usuario de la sesión; aquí devuelve uno sin personal y
      // la prueba comprueba que el handler de la 003 responde 403.
      const user = { id: 1, isStaff: false, isSuperuser: false, isActive: true };
      vi.doMock("@/lib/auth/guards", async (importOriginal) => {
        const original = await importOriginal<Record<string, unknown>>();
        const { ApiError } = await import("@/lib/api/errors");
        const forbidden = () => {
          throw new ApiError(403, { detail: "No tienes acceso a esta sección." });
        };
        return {
          ...original,
          requireApiUser: async () => user,
          requireUser: async () => user,
          requireStaff: forbidden,
          requireApiStaff: forbidden,
        };
      });
      const collection = await import("@/app/api/main_emergencytypes/route");
      const response = await collection.GET(new Request(BASE));
      expect(response.status).toBe(403);
    });

    it("Scenario: Sin sesión", async () => {
      const collection = await import("@/app/api/main_emergencytypes/route");
      const { getDb } = await import("@/lib/db");
      const response = await collection.POST(
        multipart("POST", BASE, {
          name: "Derrame de crudo",
          icon: file(PNG_BYTES, "derrame.png"),
          market: file(PNG_BYTES, "pin.png"),
          area1: "0",
          area2: "0",
          area3: "0",
        }),
      );
      expect(response.status).toBe(401);
      expect(await getDb().emergencyType.count()).toBe(0);
    });
  });
});
