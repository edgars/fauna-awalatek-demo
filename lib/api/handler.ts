import { errorResponse, jsonResponse, ApiError } from "./errors";
import { guardWrite, type GuardOptions } from "./request-guard";

export type RouteContext<P = Record<string, string>> = { params: Promise<P> };

export type ApiHandler<P> = (request: Request, context: RouteContext<P>) => Promise<Response> | Response;

export type WithApiOptions = GuardOptions & {
  /** Métodos aceptados; cualquier otro responde 405. Por defecto, todos. */
  methods?: string[];
};

/**
 * Envoltorio de toda ruta de la API web: guarda de escritura (403/415), 405 para métodos no
 * declarados, ZodError → 400 con la forma del DRF, NotFoundError → 404 y cualquier otro
 * error → 500 sin traza (con log en el servidor).
 */
export function withApi<P = Record<string, string>>(handler: ApiHandler<P>, options: WithApiOptions = {}) {
  return async (request: Request, context: RouteContext<P> = { params: Promise.resolve({} as P) }) => {
    try {
      if (options.methods && !options.methods.includes(request.method)) {
        return jsonResponse({ detail: `Método "${request.method}" no permitido.` }, 405, {
          Allow: options.methods.join(", "),
        });
      }
      const rejected = guardWrite(request, options);
      if (rejected) return rejected;
      return await handler(request, context);
    } catch (error) {
      return errorResponse(error);
    }
  };
}

/** Lee el cuerpo JSON; JSON mal formado → 400 `{"non_field_errors": ["…"]}`. */
export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new ApiError(400, { non_field_errors: ["JSON mal formado."] });
  }
}
