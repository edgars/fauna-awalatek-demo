import { z } from "@/lib/zod";

import { DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE, type Page } from "./page";

export { DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE, type Page };

const listQuerySchema = z.object({
  page: z.coerce
    .number({ error: "Debe ser un número entero." })
    .int({ error: "Debe ser un número entero." })
    .min(1, { error: "Debe ser mayor o igual a 1." })
    .default(1),
  size: z.coerce
    .number({ error: "Debe ser un número entero." })
    .int({ error: "Debe ser un número entero." })
    .min(1, { error: "Debe ser mayor o igual a 1." })
    .max(MAX_PAGE_SIZE, { error: `Debe ser menor o igual a ${MAX_PAGE_SIZE}.` })
    .default(DEFAULT_PAGE_SIZE),
  q: z.string().trim().optional(),
  ordering: z.string().trim().optional(),
});

export type ListQuery = z.infer<typeof listQuerySchema> & {
  skip: number;
  take: number;
  /** Filtros restantes (`<filtro>=valor`), que la change interpreta. */
  filters: Record<string, string>;
};

const RESERVED = new Set(["page", "size", "q", "ordering"]);

/** Lee `page`, `size`, `q`, `ordering` y los filtros; lanza ZodError → 400 `{"size": ["…"]}`. */
export function parseListQuery(input: URL | URLSearchParams | string): ListQuery {
  const params =
    input instanceof URLSearchParams
      ? input
      : input instanceof URL
        ? input.searchParams
        : new URL(input).searchParams;
  const raw: Record<string, string> = {};
  const filters: Record<string, string> = {};
  for (const [key, value] of params) {
    if (RESERVED.has(key)) {
      if (value !== "") raw[key] = value;
    } else {
      filters[key] = value;
    }
  }
  const parsed = listQuerySchema.parse(raw);
  return {
    ...parsed,
    q: parsed.q || undefined,
    ordering: parsed.ordering || undefined,
    skip: (parsed.page - 1) * parsed.size,
    take: parsed.size,
    filters,
  };
}

export function paginated<T>(items: T[], total: number, query: Pick<ListQuery, "page" | "size">): Page<T> {
  return { items, total, page: query.page, size: query.size };
}

/**
 * Traduce `ordering=campo|-campo` a un `orderBy` de Prisma, aceptando solo los campos
 * permitidos por la change; si no viene o no se permite, usa el orden por defecto.
 */
export function parseOrdering<F extends string>(
  ordering: string | undefined,
  allowed: readonly F[],
  fallback: { field: F; direction: "asc" | "desc" },
): { [K in F]?: "asc" | "desc" } {
  const value = ordering ?? "";
  const desc = value.startsWith("-");
  const field = (desc ? value.slice(1) : value) as F;
  if (allowed.includes(field)) {
    return { [field]: desc ? "desc" : "asc" } as { [K in F]?: "asc" | "desc" };
  }
  return { [fallback.field]: fallback.direction } as { [K in F]?: "asc" | "desc" };
}
