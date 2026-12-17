import { readdirSync, statSync } from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as media from "@/lib/media";
import { PNG_BYTES, file } from "../helpers/images";
import { BASE, createEmergencyEnv, multipart, type EmergencyEnv } from "../helpers/emergency-types";

// Revisión 1, ítem 3: un fallo después de crear el archivo no deja cargas parciales en disco.
// `storeUpload` es el real; en la prueba del alta solo se le pasa, en la segunda llamada, un
// contenido que hace fallar `writeFile` después de que `open(..., "wx")` creó el archivo.
vi.mock("@/lib/media", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/lib/media")>();
  return { ...original, storeUpload: vi.fn(original.storeUpload) };
});

let env: EmergencyEnv;

beforeEach(async () => {
  env = await createEmergencyEnv();
});

afterEach(async () => {
  vi.mocked(media.storeUpload).mockReset();
  await env.cleanupAll();
});

function filesUnder(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    return statSync(full).isDirectory() ? filesUnder(full) : [full];
  });
}

const unwritable = { bytes: 42 as unknown as Uint8Array, kind: { ext: "png" as const, mime: "image/png" }, originalName: "pin.png" };

describe("Revisión 1, ítem 3 — limpieza tras un fallo de escritura", () => {
  it("storeUpload borra el archivo que creó si la escritura falla", async () => {
    const real = await vi.importActual<typeof import("@/lib/media")>("@/lib/media");
    await expect(real.storeUpload(unwritable, "emergencies/9")).rejects.toThrow();
    expect(filesUnder(env.media)).toEqual([]);
  });

  it("alta: falla el segundo archivo → se revierte la fila y no queda ningún archivo", async () => {
    const real = await vi.importActual<typeof import("@/lib/media")>("@/lib/media");
    vi.mocked(media.storeUpload)
      .mockImplementationOnce(real.storeUpload)
      .mockImplementationOnce((_upload, dir) => real.storeUpload(unwritable, dir));
    const { POST } = await import("@/app/api/main_emergencytypes/route");
    const { getDb } = await import("@/lib/db");
    const response = await POST(
      multipart("POST", BASE, {
        name: "Derrame de crudo",
        icon: file(PNG_BYTES, "derrame.png"),
        market: file(PNG_BYTES, "pin.png"),
        area1: "0",
        area2: "0",
        area3: "0",
      }),
    );
    expect(response.status).toBe(500);
    expect(vi.mocked(media.storeUpload)).toHaveBeenCalledTimes(2);
    expect(await getDb().emergencyType.count()).toBe(0);
    expect(filesUnder(env.media)).toEqual([]);
  });
});
