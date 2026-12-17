import { describe, expect, it } from "vitest";
import type { MultiPolygon } from "geojson";
import { centroid, distanceToGeometryMeters, parseGeometry, pointInGeometry } from "@/lib/geo";

const zone: MultiPolygon = {
  type: "MultiPolygon",
  coordinates: [
    [
      [
        [-73.7, 4.05],
        [-73.5, 4.05],
        [-73.5, 4.25],
        [-73.7, 4.25],
        [-73.7, 4.05],
      ],
    ],
  ],
};

describe("Requirement: Geometría compartida", () => {
  it("Scenario: Punto dentro de una zona", () => {
    expect(pointInGeometry(-73.6, 4.15, zone)).toBe(true);
    expect(pointInGeometry(-70.0, 4.15, zone)).toBe(false);
  });

  it("Scenario: GeoJSON inválido", () => {
    const result = parseGeometry('{"type":"Point","coordinates":[200, 4]}', ["Point"]);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/fuera de rango/);
  });

  it("parseGeometry acepta el tipo pedido y rechaza otro tipo o texto no JSON", () => {
    expect(parseGeometry(JSON.stringify(zone), ["MultiPolygon"]).ok).toBe(true);
    expect(parseGeometry(JSON.stringify(zone), ["Point"]).ok).toBe(false);
    expect(parseGeometry("no json", ["Point"]).ok).toBe(false);
  });

  it("rechaza líneas con menos de dos posiciones (revisión 1, ítem 3)", () => {
    const single = parseGeometry('{"type":"MultiLineString","coordinates":[[[-73.6,4.15]]]}', ["MultiLineString"]);
    expect(single.ok).toBe(false);
    if (!single.ok) expect(single.error).toMatch(/al menos dos posiciones/);
    expect(parseGeometry('{"type":"LineString","coordinates":[[-73.6,4.15]]}', ["LineString"]).ok).toBe(false);
    const ring = parseGeometry('{"type":"Polygon","coordinates":[[[0,0],[1,0],[0,0]]]}', ["Polygon"]);
    expect(ring.ok).toBe(false);
    const open = parseGeometry('{"type":"Polygon","coordinates":[[[0,0],[1,0],[1,1],[0,1]]]}', ["Polygon"]);
    expect(open.ok).toBe(false);
    const good = parseGeometry('{"type":"MultiLineString","coordinates":[[[-1,0],[1,0]]]}', ["MultiLineString"]);
    expect(good.ok).toBe(true);
    if (good.ok) expect(Number.isFinite(distanceToGeometryMeters(0, 1, good.value))).toBe(true);
  });

  it("distancia en metros de un caso conocido", () => {
    // 1 grado de latitud ≈ 111.195 km (radio medio 6371008.8 m).
    const d = distanceToGeometryMeters(0, 0, { type: "Point", coordinates: [0, 1] });
    expect(d).toBeGreaterThan(111_150);
    expect(d).toBeLessThan(111_250);
    expect(distanceToGeometryMeters(-73.6, 4.15, zone)).toBe(0);
    // Punto a 0,1° al este del borde x=-73.5 en la latitud 4.15 → ≈ 11.09 km.
    const out = distanceToGeometryMeters(-73.4, 4.15, zone);
    expect(out).toBeGreaterThan(11_000);
    expect(out).toBeLessThan(11_200);
    const line = distanceToGeometryMeters(0, 1, { type: "MultiLineString", coordinates: [[[-1, 0], [1, 0]]] });
    expect(line).toBeGreaterThan(111_150);
    expect(line).toBeLessThan(111_250);
  });

  it("centroide de un caso conocido", () => {
    const c = centroid(zone);
    expect(c.lon).toBeCloseTo(-73.6, 6);
    expect(c.lat).toBeCloseTo(4.15, 6);
  });
});
