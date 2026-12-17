import { ZodError } from "zod";
import "@/lib/zod";

/**
 * Cuerpo de error de validación con la forma del DRF del legado (A-001-04):
 * `{"<campo>": ["<mensaje>"]}`; error sin campo en `non_field_errors`.
 */
export type FieldErrors = Record<string, string[]>;

export const NON_FIELD_ERRORS = "non_field_errors";

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly body: unknown,
    /** Cabeceras extra de la respuesta (p. ej. WWW-Authenticate en 401, 035). */
    public readonly headers?: HeadersInit,
  ) {
    super(typeof body === "object" && body && "detail" in body ? String(body.detail) : `HTTP ${status}`);
    this.name = "ApiError";
  }
}

export class ValidationError extends ApiError {
  constructor(public readonly fields: FieldErrors) {
    super(400, fields);
    this.name = "ValidationError";
  }
}

export class NotFoundError extends ApiError {
  constructor() {
    super(404, { detail: "No encontrado." });
    this.name = "NotFoundError";
  }
}

function addError(target: FieldErrors, field: string, message: string) {
  (target[field] ??= []).push(message);
}

/** Convierte un ZodError a `{"<campo>": ["<mensaje>"]}`. */
export function zodToFieldErrors(error: ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    if (issue.code === "unrecognized_keys" && issue.path.length === 0) {
      for (const key of issue.keys) {
        addError(out, key, "Campo no permitido.");
      }
      continue;
    }
    const field = issue.path.length > 0 ? issue.path.map(String).join(".") : NON_FIELD_ERRORS;
    addError(out, field, issue.message);
  }
  return out;
}

export function jsonResponse(body: unknown, status = 200, headers?: HeadersInit): Response {
  return Response.json(body, { status, headers });
}

export function errorResponse(error: unknown): Response {
  if (error instanceof ZodError) {
    return jsonResponse(zodToFieldErrors(error), 400);
  }
  if (error instanceof ApiError) {
    return jsonResponse(error.body, error.status, error.headers);
  }
  console.error("[api] error no controlado", error);
  return jsonResponse({ detail: "Error interno." }, 500);
}
