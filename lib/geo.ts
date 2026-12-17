import {
  booleanPointInPolygon,
  booleanPointOnLine,
  centroid as turfCentroid,
  distance as turfDistance,
  point as turfPoint,
  pointToLineDistance,
  polygonToLine,
} from "@turf/turf";
import type {
  Feature,
  Geometry,
  LineString,
  MultiLineString,
  MultiPolygon,
  Polygon,
  Position,
} from "geojson";

// Geometría compartida (D-07): columnas `String` con GeoJSON (`Geometry`, no `Feature`),
// coordenadas [lon, lat] en SRID 4326. Sin índice espacial: las changes filtran por empresa
// antes de calcular.
export type GeometryKind = Geometry["type"];
export type GeoResult<T> = { ok: true; value: T } | { ok: false; error: string };

const KINDS: GeometryKind[] = [
  "Point",
  "MultiPoint",
  "LineString",
  "MultiLineString",
  "Polygon",
  "MultiPolygon",
  "GeometryCollection",
];

function isPosition(value: unknown): value is Position {
  return Array.isArray(value) && value.length >= 2 && value.every((n) => typeof n === "number" && Number.isFinite(n));
}

/** Recorre las posiciones; devuelve el error de la primera inválida. */
function checkPositions(coordinates: unknown, depth: number): string | null {
  if (depth === 0) {
    if (!isPosition(coordinates)) return "Coordenadas mal formadas.";
    const [lon, lat] = coordinates;
    if (lon < -180 || lon > 180 || lat < -90 || lat > 90) {
      return "Coordenadas fuera de rango: longitud entre -180 y 180, latitud entre -90 y 90.";
    }
    return null;
  }
  if (!Array.isArray(coordinates) || coordinates.length === 0) return "Coordenadas mal formadas.";
  for (const child of coordinates) {
    const error = checkPositions(child, depth - 1);
    if (error) return error;
  }
  return null;
}

const DEPTH: Record<Exclude<GeometryKind, "GeometryCollection">, number> = {
  Point: 0,
  MultiPoint: 1,
  LineString: 1,
  MultiLineString: 2,
  Polygon: 2,
  MultiPolygon: 3,
};

function validate(value: unknown, kinds: readonly GeometryKind[]): GeoResult<Geometry> {
  if (typeof value !== "object" || value === null || !("type" in value)) {
    return { ok: false, error: "GeoJSON inválido: se esperaba un objeto Geometry." };
  }
  const type = (value as { type: unknown }).type as GeometryKind;
  if (!KINDS.includes(type)) {
    return { ok: false, error: "GeoJSON inválido: se esperaba un objeto Geometry." };
  }
  if (!kinds.includes(type)) {
    return { ok: false, error: `Tipo de geometría no permitido: ${type} (se esperaba ${kinds.join(", ")}).` };
  }
  if (type === "GeometryCollection") {
    const geometries = (value as { geometries?: unknown }).geometries;
    if (!Array.isArray(geometries)) return { ok: false, error: "GeoJSON inválido: falta geometries." };
    for (const child of geometries) {
      const result = validate(child, KINDS.filter((k) => k !== "GeometryCollection"));
      if (!result.ok) return result;
    }
    return { ok: true, value: value as Geometry };
  }
  const error = checkPositions((value as { coordinates?: unknown }).coordinates, DEPTH[type]);
  if (error) return { ok: false, error };
  return { ok: true, value: value as Geometry };
}

/** Lee el texto GeoJSON y valida el tipo pedido y el rango de las coordenadas. */
export function parseGeometry(text: string, kinds: readonly GeometryKind[] = KINDS): GeoResult<Geometry> {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return { ok: false, error: "GeoJSON inválido: el texto no es JSON." };
  }
  return validate(value, kinds);
}

function lines(geometry: Polygon | MultiPolygon): Array<Feature<LineString | MultiLineString>> {
  const converted = polygonToLine(geometry);
  if (converted.type === "FeatureCollection") {
    return converted.features as Array<Feature<LineString | MultiLineString>>;
  }
  return [converted as Feature<LineString | MultiLineString>];
}

/** ¿El punto (lon, lat) está dentro de la geometría (o sobre ella, para puntos y líneas)? */
export function pointInGeometry(lon: number, lat: number, geometry: Geometry): boolean {
  const pt = turfPoint([lon, lat]);
  switch (geometry.type) {
    case "Polygon":
    case "MultiPolygon":
      return booleanPointInPolygon(pt, geometry);
    case "LineString":
      return booleanPointOnLine(pt, geometry);
    case "MultiLineString":
      return geometry.coordinates.some((c) => booleanPointOnLine(pt, { type: "LineString", coordinates: c }));
    case "Point":
      return geometry.coordinates[0] === lon && geometry.coordinates[1] === lat;
    case "MultiPoint":
      return geometry.coordinates.some((c) => c[0] === lon && c[1] === lat);
    case "GeometryCollection":
      return geometry.geometries.some((g) => pointInGeometry(lon, lat, g));
  }
}

/** Distancia en metros del punto a la geometría (0 si está dentro de un polígono). */
export function distanceToGeometryMeters(lon: number, lat: number, geometry: Geometry): number {
  const pt = turfPoint([lon, lat]);
  switch (geometry.type) {
    case "Point":
      return turfDistance(pt, geometry.coordinates, { units: "meters" });
    case "MultiPoint":
      return Math.min(...geometry.coordinates.map((c) => turfDistance(pt, c, { units: "meters" })));
    case "LineString":
      return pointToLineDistance(pt, geometry, { units: "meters" });
    case "MultiLineString":
      return Math.min(
        ...geometry.coordinates.map((c) =>
          pointToLineDistance(pt, { type: "LineString", coordinates: c }, { units: "meters" }),
        ),
      );
    case "Polygon":
    case "MultiPolygon": {
      if (booleanPointInPolygon(pt, geometry)) return 0;
      return Math.min(
        ...lines(geometry).map((line) => distanceToGeometryMeters(lon, lat, line.geometry)),
      );
    }
    case "GeometryCollection":
      return Math.min(...geometry.geometries.map((g) => distanceToGeometryMeters(lon, lat, g)));
  }
}

/** Centroide (media de los vértices, como `turf.centroid`). */
export function centroid(geometry: Geometry): { lon: number; lat: number } {
  const [lon, lat] = turfCentroid(geometry).geometry.coordinates;
  return { lon, lat };
}
