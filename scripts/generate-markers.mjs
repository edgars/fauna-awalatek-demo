// D-003-03: genera las 7 imágenes de marcador por defecto (alfiler de mapa 48×48 px, fondo
// transparente) en public/static/images/markers/<color>.png, el camino del legado. Los originales
// del legado no están disponibles; quien los tenga solo sustituye los archivos.
// Sin dependencias: PNG RGBA escrito a mano con zlib. Uso: node scripts/generate-markers.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { deflateSync } from "node:zlib";

const SIZE = 48;
const SAMPLES = 4; // supermuestreo por eje para suavizar bordes
const COLORS = {
  blue: [42, 129, 203],
  green: [42, 173, 39],
  orange: [203, 132, 39],
  purple: [156, 43, 203],
  red: [203, 43, 62],
  sky: [64, 176, 230],
  yellow: [202, 196, 40],
};

const HEAD = { x: 24, y: 17, r: 14 };
const TIP = { x: 24, y: 46 };
const DOT_R = 5.5;

// Dentro del alfiler: círculo de la cabeza o triángulo tangente hasta la punta.
function inPin(x, y) {
  const dx = x - HEAD.x;
  const dy = y - HEAD.y;
  if (dx * dx + dy * dy <= HEAD.r * HEAD.r) return true;
  if (y < HEAD.y || y > TIP.y) return false;
  const halfWidth = (HEAD.r * (TIP.y - y)) / (TIP.y - HEAD.y);
  return Math.abs(dx) <= halfWidth;
}

function inDot(x, y) {
  const dx = x - HEAD.x;
  const dy = y - HEAD.y;
  return dx * dx + dy * dy <= DOT_R * DOT_R;
}

function crc32(buffer) {
  let crc = ~0;
  for (const byte of buffer) {
    crc ^= byte;
    for (let k = 0; k < 8; k += 1) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return ~crc >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, crc]);
}

function render([r, g, b]) {
  const raw = Buffer.alloc(SIZE * (SIZE * 4 + 1));
  for (let y = 0; y < SIZE; y += 1) {
    raw[y * (SIZE * 4 + 1)] = 0; // filtro "None"
    for (let x = 0; x < SIZE; x += 1) {
      let pin = 0;
      let dot = 0;
      for (let sy = 0; sy < SAMPLES; sy += 1) {
        for (let sx = 0; sx < SAMPLES; sx += 1) {
          const px = x + (sx + 0.5) / SAMPLES;
          const py = y + (sy + 0.5) / SAMPLES;
          if (inPin(px, py)) {
            pin += 1;
            if (inDot(px, py)) dot += 1;
          }
        }
      }
      const total = SAMPLES * SAMPLES;
      const alpha = pin / total;
      const white = pin ? dot / pin : 0;
      const offset = y * (SIZE * 4 + 1) + 1 + x * 4;
      raw[offset] = Math.round(r + (255 - r) * white);
      raw[offset + 1] = Math.round(g + (255 - g) * white);
      raw[offset + 2] = Math.round(b + (255 - b) * white);
      raw[offset + 3] = Math.round(alpha * 255);
    }
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(SIZE, 0);
  header.writeUInt32BE(SIZE, 4);
  header[8] = 8; // bits por canal
  header[9] = 6; // RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

const outDir = path.join("public", "static", "images", "markers");
mkdirSync(outDir, { recursive: true });
for (const [name, rgb] of Object.entries(COLORS)) {
  writeFileSync(path.join(outDir, `${name}.png`), render(rgb));
  console.log(`${outDir}/${name}.png`);
}
