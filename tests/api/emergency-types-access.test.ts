import { existsSync } from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import * as collection from "@/app/api/main_emergencytypes/route";
import * as member from "@/app/api/main_emergencytypes/[id]/route";
import { getDb } from "@/lib/db";
import { getNavigation } from "@/lib/navigation";
import { file, PNG_BYTES } from "../helpers/images";
import {
  BASE,
  createEmergencyEnv,
  ctx,
  del,
  get,
  json,
  multipart,
  type As,
  type EmergencyEnv,
} from "../helpers/emergency-types";
import { createSessionCookie, type Role } from "../helpers/staff-session";

// D-06, D-003-05 y revisión 1, ítem 1: los cinco handlers de la API de pantalla son solo para el
// personal. Se prueban con la guarda real de la 035 y sesiones reales (`auth_session` + cookie
// `fauna_session`, tests/helpers/staff-session.ts): sin sesión 401, sin personal 403 y personal o
// superusuario con acceso. Mientras `lib/auth/guards.ts` no exista (035 sin juntar) el bloque se
// salta; tras el merge corre y falla en cada handler que no llame a la guarda.
const hasGuards = existsSync(path.resolve(__dirname, "../../lib/auth/guards.ts"));

let env: EmergencyEnv;
let seededId: number;

beforeEach(async () => {
  env = await createEmergencyEnv();
  const row = await getDb().emergencyType.create({
    data: { name: "Derrame de crudo", icon: "emergencies/1/derrame.png", market: "emergencies/1/pin.png" },
  });
  seededId = row.id;
});

afterEach(async () => {
  await env.cleanupAll();
});

const newType = () => ({
  name: "Fauna atropellada",
  icon: file(PNG_BYTES, "fauna.png"),
  market: file(PNG_BYTES, "pin.png"),
  area1: "0",
  area2: "0",
  area3: "0",
});

type Call = { name: string; run: (as: As) => Promise<Response>; ok: number };

const calls = (): Call[] => {
  const id = String(seededId);
  return [
    { name: "GET lista", ok: 200, run: (as) => collection.GET(get(BASE, as)) },
    { name: "POST alta", ok: 201, run: (as) => collection.POST(multipart("POST", BASE, newType(), as)) },
    { name: "GET detalle", ok: 200, run: (as) => member.GET(get(`${BASE}/${id}`, as), ctx({ id })) },
    {
      name: "PATCH edición",
      ok: 200,
      run: (as) => member.PATCH(json("PATCH", `${BASE}/${id}`, { name: "Cambiado" }, as), ctx({ id })),
    },
    { name: "DELETE", ok: 204, run: (as) => member.DELETE(del(`${BASE}/${id}`, as), ctx({ id })) },
  ];
};

async function snapshot() {
  return getDb().emergencyType.findMany({ orderBy: { id: "asc" } });
}

async function cookie(role: Role): Promise<string> {
  const value = await createSessionCookie(getDb(), role);
  if (!value) throw new Error("La 035 está juntada pero sus tablas (users_user, auth_session) no existen.");
  return value;
}

describe("Requirement: Acceso de personal", () => {
  it("Scenario: Usuario sin rol de personal (navegación)", () => {
    const labels = getNavigation({ isStaff: false, isSuperuser: false }).flatMap((g) => g.items.map((i) => i.label));
    expect(labels).not.toContain("Tipos de Emergencia");
  });

  describe.skipIf(!hasGuards)("API con la guarda de la 035", () => {
    it("Scenario: Usuario sin rol de personal", async () => {
      const user = await cookie("user");
      const before = await snapshot();
      for (const call of calls()) {
        const response = await call.run(user);
        expect(response.status, call.name).toBe(403);
        expect(await response.json(), call.name).toEqual({ detail: "No tienes acceso a esta sección." });
      }
      expect(await snapshot()).toEqual(before);
    });

    it("Scenario: Sin sesión", async () => {
      const before = await snapshot();
      for (const call of calls()) {
        const response = await call.run(null);
        expect(response.status, call.name).toBe(401);
      }
      expect(await snapshot()).toEqual(before);
    });

    it("personal y superusuario acceden a los cinco handlers", async () => {
      for (const role of ["staff", "superuser"] as const) {
        const session = await cookie(role);
        for (const call of calls()) {
          const response = await call.run(session);
          expect(response.status, `${role} ${call.name}`).toBe(call.ok);
        }
        const row = await getDb().emergencyType.create({
          data: { name: "Derrame de crudo", icon: "emergencies/1/derrame.png", market: "emergencies/1/pin.png" },
        });
        seededId = row.id;
      }
    });
  });
});
