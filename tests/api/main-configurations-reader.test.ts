import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { getDb } from "@/lib/db";
import {
  DEFAULT_PROXIMITY_DISTANCE,
  getConfigurationValue,
  getProximityDistanceMeters,
  isZoneRestrictionEnabled,
} from "@/lib/configuration";
import { createTestDb, type TestDb } from "../helpers/db";
import { seedConfigurations } from "../helpers/main-configurations";

let db: TestDb;
beforeEach(() => {
  db = createTestDb();
});
afterEach(async () => {
  await db.cleanup();
});

async function setOnly(key: string, value: string | null) {
  await getDb().mainConfiguration.deleteMany({ where: { key } });
  if (value !== null) await seedConfigurations([{ key, value }]);
}

describe("Requirement: Lectura de las claves de validación de reportes", () => {
  it("Scenario: Restricción desactivada", async () => {
    await setOnly("ONLY_EMERGENCIES_WITHIN_ZONE", "OFF");
    expect(await isZoneRestrictionEnabled()).toBe(false);
    await setOnly("ONLY_EMERGENCIES_WITHIN_ZONE", "ON");
    expect(await isZoneRestrictionEnabled()).toBe(true);
    await setOnly("ONLY_EMERGENCIES_WITHIN_ZONE", "off");
    expect(await isZoneRestrictionEnabled()).toBe(true);
    await setOnly("ONLY_EMERGENCIES_WITHIN_ZONE", null);
    expect(await isZoneRestrictionEnabled()).toBe(true);
  });

  it("Scenario: Distancia por defecto", async () => {
    expect(await getProximityDistanceMeters()).toBe(50);
    expect(DEFAULT_PROXIMITY_DISTANCE).toBe(50);
    await setOnly("PROXIMITY_DISTANCE", "50 m");
    expect(await getProximityDistanceMeters()).toBe(50);
    await setOnly("PROXIMITY_DISTANCE", "120");
    expect(await getProximityDistanceMeters()).toBe(120);
    await setOnly("PROXIMITY_DISTANCE", " 300 ");
    expect(await getProximityDistanceMeters()).toBe(300);
  });

  it("A-002-08: enteros que acepta int() de Python mantienen su valor; lo demás vale 50", async () => {
    const cases: Array<[string, number]> = [
      ["+120", 120],
      ["1_200", 1200],
      ["-5", -5],
      ["007", 7],
      ["\t+1_0_0\n", 100],
      ["\u0661\u0662\u0660", 120],
      ["1__200", 50],
      ["_120", 50],
      ["120_", 50],
      ["+", 50],
      ["", 50],
      ["12.5", 50],
      ["1e3", 50],
      ["0x10", 50],
      ["+-1", 50],
      ["1 200", 50],
      // Revisión 2: `int()` quita en los extremos solo la propiedad Unicode White_Space (no U+FEFF,
      // ni U+001C..U+001F, que `str.isspace()` sí considera espacio).
      ["\u0085120\u0085", 120],
      ["\u001c120\u001f", 50],
      ["\u00a0\u3000120\u2028", 120],
      ["\uFEFF120", 50],
      ["120\uFEFF", 50],
      ["\u200b120", 50],
    ];
    for (const [value, expected] of cases) {
      await setOnly("PROXIMITY_DISTANCE", value);
      expect({ value, meters: await getProximityDistanceMeters() }).toEqual({ value, meters: expected });
    }
  });

  it("Scenario: Clave repetida", async () => {
    await seedConfigurations([
      { id: 7, key: "PROXIMITY_DISTANCE", value: "200" },
      { id: 3, key: "PROXIMITY_DISTANCE", value: "80" },
    ]);
    expect(await getProximityDistanceMeters()).toBe(80);
    expect(await getConfigurationValue("PROXIMITY_DISTANCE")).toBe("80");
    expect(await getConfigurationValue("proximity_distance")).toBeNull();
  });
});
