import type { FieldErrors } from "./errors";

// Cliente de la API web para las pantallas (navegador). Siempre JSON (la guarda de escritura
// exige `application/json`) y mismo origen.
export class ApiRequestError extends Error {
  constructor(
    public readonly status: number,
    public readonly body: unknown,
  ) {
    super(
      typeof body === "object" && body !== null && "detail" in body
        ? String((body as { detail: unknown }).detail)
        : `Error ${status}`,
    );
    this.name = "ApiRequestError";
  }

  /** Errores por campo de un 400 (`{"<campo>": ["…"]}`), o `null`. */
  get fieldErrors(): FieldErrors | null {
    if (this.status !== 400 || typeof this.body !== "object" || this.body === null) return null;
    return this.body as FieldErrors;
  }
}

export async function apiFetch<T>(url: string, init: RequestInit & { json?: unknown } = {}): Promise<T> {
  const { json, headers, ...rest } = init;
  const response = await fetch(url, {
    ...rest,
    headers: {
      Accept: "application/json",
      ...(json !== undefined ? { "Content-Type": "application/json" } : {}),
      ...headers,
    },
    body: json !== undefined ? JSON.stringify(json) : rest.body,
  });
  const text = await response.text();
  const body: unknown = text ? JSON.parse(text) : null;
  if (!response.ok) {
    throw new ApiRequestError(response.status, body);
  }
  return body as T;
}
