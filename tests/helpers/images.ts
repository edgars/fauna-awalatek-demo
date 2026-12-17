import { readFileSync } from "node:fs";
import path from "node:path";

// Imágenes reales para las pruebas de subida (PNG de los marcadores por defecto) y firmas mínimas.
const ROOT = path.resolve(__dirname, "../..");

export const PNG_BYTES = readFileSync(path.join(ROOT, "public/static/images/markers/red.png"));
export const JPEG_BYTES = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46]);
export const GIF_BYTES = Buffer.from("GIF89a\x01\x00\x01\x00", "latin1");
export const WEBP_BYTES = Buffer.concat([Buffer.from("RIFF"), Buffer.from([0x1a, 0, 0, 0]), Buffer.from("WEBPVP8 ")]);
export const HTML_BYTES = Buffer.from("<html><script>alert(1)</script></html>");

export function file(bytes: Uint8Array, name: string, type = "image/png"): File {
  return new File([new Uint8Array(bytes)], name, { type });
}

/** PNG válido de `size` bytes (firma real seguida de relleno). */
export function bigPng(size: number): File {
  const bytes = new Uint8Array(size);
  bytes.set(PNG_BYTES.subarray(0, 8));
  return new File([bytes], "grande.png", { type: "image/png" });
}
