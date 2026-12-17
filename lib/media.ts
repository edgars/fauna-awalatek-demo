import { randomBytes } from "node:crypto";
import { mkdir, open, readFile, rm, stat } from "node:fs/promises";
import path from "node:path";
import { appOrigin, DEFAULT_MEDIA_ROOT } from "@/lib/env";
import { INVALID_IMAGE_MESSAGE, MAX_UPLOAD_BYTES, mediaUrl, TOO_LARGE_MESSAGE } from "@/lib/media-url";

export {
  ACCEPTED_IMAGE_TYPES,
  INVALID_IMAGE_MESSAGE,
  MAX_UPLOAD_BYTES,
  MEDIA_URL,
  mediaUrl,
  TOO_LARGE_MESSAGE,
} from "@/lib/media-url";

// Almacenamiento de archivos subidos (D-003-01): carpeta MEDIA_ROOT en disco, servida sin login
// en /media/<ruta>. Solo imágenes PNG, JPEG, GIF y WEBP reconocidas por el contenido, hasta 5 MB
// (D-003-02). Reutilizable por las changes siguientes (032, 028, 011…).

export type ImageKind = { ext: "png" | "jpg" | "gif" | "webp"; mime: string };

const CONTENT_TYPES: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
};

/** Carpeta absoluta de archivos subidos (MEDIA_ROOT, relativa a la carpeta de arranque). */
export function mediaRoot(source: Record<string, string | undefined> = process.env): string {
  // Ruta elegida en tiempo de ejecución: el build no debe rastrear el proyecto entero.
  return path.resolve(/* turbopackIgnore: true */ source.MEDIA_ROOT?.trim() || DEFAULT_MEDIA_ROOT);
}

/** `APP_BASE_URL` (origen) + `/media/<ruta>`, como la URL absoluta del DRF; vacía → `null`. */
export function absoluteMediaUrl(relPath: string | null | undefined): string | null {
  const url = mediaUrl(relPath);
  return url === null ? null : `${appOrigin()}${url}`;
}

function startsWith(bytes: Uint8Array, signature: number[], offset = 0): boolean {
  if (bytes.length < offset + signature.length) return false;
  return signature.every((byte, i) => bytes[offset + i] === byte);
}

const ascii = (text: string) => [...text].map((c) => c.charCodeAt(0));

/** Tipo de imagen por la firma de los primeros bytes; la extensión y el `type` no cuentan. */
export function detectImage(bytes: Uint8Array): ImageKind | null {
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return { ext: "png", mime: "image/png" };
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return { ext: "jpg", mime: "image/jpeg" };
  if (startsWith(bytes, ascii("GIF87a")) || startsWith(bytes, ascii("GIF89a"))) return { ext: "gif", mime: "image/gif" };
  if (startsWith(bytes, ascii("RIFF")) && startsWith(bytes, ascii("WEBP"), 8)) return { ext: "webp", mime: "image/webp" };
  return null;
}

/** Error de un archivo subido, con el mensaje para el campo. */
export class UploadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UploadError";
  }
}

export type CheckedUpload = { bytes: Uint8Array; kind: ImageKind; originalName: string };

/** Valida tamaño y tipo real; lanza UploadError con el mensaje del campo. */
export async function checkUpload(file: File): Promise<CheckedUpload> {
  if (file.size > MAX_UPLOAD_BYTES) throw new UploadError(TOO_LARGE_MESSAGE);
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (bytes.length > MAX_UPLOAD_BYTES) throw new UploadError(TOO_LARGE_MESSAGE);
  const kind = detectImage(bytes);
  if (!kind) throw new UploadError(INVALID_IMAGE_MESSAGE);
  return { bytes, kind, originalName: file.name };
}

/**
 * Nombre saneado: base del nombre original (sin carpetas ni extensión), caracteres fuera de
 * `[A-Za-z0-9._-]` → `_`, extensión según el tipo detectado (`.jpeg` se conserva si venía así).
 */
export function sanitizeFileName(originalName: string, kind: ImageKind): string {
  const base = originalName.split(/[\\/]/).pop() ?? "";
  const dot = base.lastIndexOf(".");
  const stem = dot > 0 ? base.slice(0, dot) : base;
  const originalExt = dot > 0 ? base.slice(dot + 1).toLowerCase() : "";
  const ext = kind.ext === "jpg" && originalExt === "jpeg" ? "jpeg" : kind.ext;
  let clean = stem.replace(/[^A-Za-z0-9._-]/g, "_").replace(/^\.+/, "");
  if (clean === "") clean = "archivo";
  return `${clean}.${ext}`;
}

const ALPHANUMERIC = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

function randomSuffix(length = 7): string {
  const bytes = randomBytes(length);
  return [...bytes].map((b) => ALPHANUMERIC[b % ALPHANUMERIC.length]).join("");
}

/** Separa y valida una ruta relativa: sin `..`, sin segmentos vacíos ni absolutos. */
function safeSegments(relPath: string): string[] | null {
  if (relPath.startsWith("/") || relPath.includes("\\") || relPath.includes("\0")) return null;
  const segments = relPath.split("/");
  if (segments.some((s) => s === "" || s === "." || s === "..")) return null;
  return segments;
}

/** Ruta absoluta dentro de MEDIA_ROOT, o `null` si saldría de la carpeta. */
export function resolveMediaPath(relPath: string, root = mediaRoot()): string | null {
  const segments = safeSegments(relPath);
  if (!segments) return null;
  const absolute = path.resolve(/* turbopackIgnore: true */ root, ...segments);
  if (!absolute.startsWith(root + path.sep)) return null;
  return absolute;
}

/**
 * Guarda un archivo ya validado en `<dir>/<nombre saneado>` dentro de MEDIA_ROOT sin
 * sobrescribir: si el nombre existe, añade `_` + 7 caracteres alfanuméricos antes de la
 * extensión (como `get_available_name` del Django). Devuelve la ruta relativa.
 */
export async function storeUpload(upload: CheckedUpload, dir: string): Promise<string> {
  const root = mediaRoot();
  const name = sanitizeFileName(upload.originalName, upload.kind);
  const dot = name.lastIndexOf(".");
  const stem = name.slice(0, dot);
  const ext = name.slice(dot);
  const folder = resolveMediaPath(dir, root);
  if (!folder) throw new Error(`Carpeta de destino inválida: ${dir}`);
  await mkdir(/* turbopackIgnore: true */ folder, { recursive: true });
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const candidate = attempt === 0 ? name : `${stem}_${randomSuffix()}${ext}`;
    const relPath = `${dir}/${candidate}`;
    const target = path.join(/* turbopackIgnore: true */ folder, candidate);
    let handle;
    try {
      handle = await open(target, "wx");
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "EEXIST") continue;
      throw error;
    }
    // El archivo ya existe en su ruta final: si la escritura o el cierre fallan, se retira aquí,
    // porque el llamador todavía no conoce la ruta (revisión 1, ítem 3).
    try {
      try {
        await handle.writeFile(upload.bytes);
      } finally {
        await handle.close();
      }
    } catch (error) {
      await rm(/* turbopackIgnore: true */ target, { force: true });
      throw error;
    }
    return relPath;
  }
  throw new Error("No se encontró un nombre libre para el archivo.");
}

/** Valida y guarda (`checkUpload` + `storeUpload`). */
export async function saveUpload(file: File, dir: string): Promise<string> {
  return storeUpload(await checkUpload(file), dir);
}

/** Borra un archivo subido (limpieza tras un alta fallida); ignora si ya no existe. */
export async function removeUpload(relPath: string): Promise<void> {
  const absolute = resolveMediaPath(relPath);
  if (absolute) await rm(/* turbopackIgnore: true */ absolute, { force: true });
}

/** Lee un archivo subido para servirlo; `null` si la ruta es inválida o no existe. */
export async function readMedia(relPath: string): Promise<{ body: Buffer; contentType: string } | null> {
  const absolute = resolveMediaPath(relPath);
  if (!absolute) return null;
  try {
    const info = await stat(/* turbopackIgnore: true */ absolute);
    if (!info.isFile()) return null;
    const ext = path.extname(absolute).slice(1).toLowerCase();
    return { body: await readFile(/* turbopackIgnore: true */ absolute), contentType: CONTENT_TYPES[ext] ?? "application/octet-stream" };
  } catch {
    return null;
  }
}
