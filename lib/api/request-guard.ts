import { appOrigin } from "@/lib/env";
import { jsonResponse } from "./errors";

// A-001-05: no hay CORS (app y API comparten origen, D-23). La escritura se protege por
// `Origin` y por el tipo de contenido, que un formulario HTML de otro sitio no puede imitar.
const WRITE_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);
const BODY_METHODS = new Set(["POST", "PUT", "PATCH"]);

export type GuardOptions = {
  multipart?: boolean;
  /** Acepta `application/x-www-form-urlencoded` (solo login/refresh/logout JWT, D-035-02). */
  form?: boolean;
};

function mediaType(request: Request): string {
  return (request.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
}

function hasBody(request: Request): boolean {
  if (BODY_METHODS.has(request.method)) return true;
  const length = request.headers.get("content-length");
  return Boolean(request.headers.get("content-type")) || (length !== null && length !== "0");
}

/** Devuelve la respuesta de rechazo, o `null` si la petición puede seguir. */
export function guardWrite(request: Request, options: GuardOptions = {}): Response | null {
  if (!WRITE_METHODS.has(request.method)) return null;

  const origin = request.headers.get("origin");
  if (origin !== null && origin !== appOrigin()) {
    return jsonResponse({ detail: "Origen no permitido." }, 403);
  }

  if (hasBody(request)) {
    const type = mediaType(request);
    const allowed =
      type === "application/json" ||
      (options.multipart === true && type === "multipart/form-data") ||
      (options.form === true && type === "application/x-www-form-urlencoded");
    if (!allowed) {
      return jsonResponse({ detail: "Tipo de contenido no soportado." }, 415);
    }
  }
  return null;
}
