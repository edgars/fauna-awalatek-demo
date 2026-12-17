// URLs de los archivos subidos (D-003-01). Sin dependencias de Node: lo usan también las pantallas.
export const MEDIA_URL = "/media/";

// D-003-02: solo imágenes PNG, JPEG, GIF y WEBP de hasta 5 MB. El servidor reconoce el tipo por el
// contenido (`lib/media.ts`); el formulario adelanta la comprobación por `type` y tamaño.
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 242 880
export const ACCEPTED_IMAGE_TYPES = ["image/png", "image/jpeg", "image/gif", "image/webp"] as const;
export const INVALID_IMAGE_MESSAGE = "Suba una imagen PNG, JPEG, GIF o WEBP.";
export const TOO_LARGE_MESSAGE = "El archivo supera el máximo de 5 MB.";

function encodePath(relPath: string): string {
  return relPath
    .split("/")
    .filter((segment) => segment !== "")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

/** Ruta relativa a MEDIA_ROOT → `/media/<ruta>` (como `FieldFile.url` del legado); vacía → `null`. */
export function mediaUrl(relPath: string | null | undefined): string | null {
  if (!relPath) return null;
  return `${MEDIA_URL}${encodePath(relPath)}`;
}
