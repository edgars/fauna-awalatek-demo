import { ApiError, NON_FIELD_ERRORS } from "@/lib/api/errors";

/**
 * Cuerpo de login/refresh/logout JWT (D-035-02): JSON, `application/x-www-form-urlencoded` o
 * `multipart/form-data`, como los parsers del DRF del legado. Los archivos de multipart se ignoran.
 */
export async function readBody(request: Request): Promise<Record<string, unknown>> {
  const type = (request.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
  if (type === "application/x-www-form-urlencoded" || type === "multipart/form-data") {
    let form: FormData;
    try {
      form = await request.formData();
    } catch {
      throw new ApiError(400, { [NON_FIELD_ERRORS]: ["Cuerpo mal formado."] });
    }
    const out: Record<string, unknown> = {};
    for (const [key, value] of form.entries()) {
      if (typeof value === "string" && !(key in out)) out[key] = value;
    }
    return out;
  }
  const text = await request.text();
  if (text.trim() === "") return {};
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new ApiError(400, { [NON_FIELD_ERRORS]: ["JSON mal formado."] });
  }
  return parsed !== null && typeof parsed === "object" && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : {};
}
