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
