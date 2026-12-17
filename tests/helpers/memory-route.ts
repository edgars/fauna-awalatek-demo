import { z } from "@/lib/zod";
import { readJson, withApi } from "@/lib/api/handler";
import { NotFoundError } from "@/lib/api/errors";
import { paginated, parseListQuery } from "@/lib/api/pagination";
import { parsePatch } from "@/lib/api/patch";

// Ruta de prueba con almacén en memoria (solo en tests/): ejercita las convenciones de la API
// web sin ninguna tabla de dominio.
export const itemSchema = z.object({
  name: z.string().trim().min(1, { error: "Este campo no puede estar en blanco." }).max(100),
  description: z.string().max(500).default(""),
});

type Item = { id: number } & z.infer<typeof itemSchema>;

export function createMemoryRoute(seed: Item[] = []) {
  const store = new Map<number, Item>(seed.map((item) => [item.id, { ...item }]));
  let nextId = Math.max(0, ...seed.map((i) => i.id)) + 1;
  let handlerRuns = 0;

  const collection = {
    GET: withApi(async (request) => {
      const query = parseListQuery(request.url);
      let items = [...store.values()];
      if (query.q) items = items.filter((i) => i.name.toLowerCase().includes(query.q!.toLowerCase()));
      return Response.json(paginated(items.slice(query.skip, query.skip + query.take), items.length, query));
    }),
    POST: withApi(async (request) => {
      handlerRuns += 1;
      const data = itemSchema.parse(await readJson(request));
      const item = { id: nextId++, ...data };
      store.set(item.id, item);
      return Response.json(item, { status: 201 });
    }),
  };

  const member = {
    GET: withApi<{ id: string }>(async (_request, { params }) => {
      const item = store.get(Number((await params).id));
      if (!item) throw new NotFoundError();
      return Response.json(item);
    }),
    PATCH: withApi<{ id: string }>(async (request, { params }) => {
      handlerRuns += 1;
      const id = Number((await params).id);
      const item = store.get(id);
      if (!item) throw new NotFoundError();
      const changes = parsePatch(itemSchema, await readJson(request));
      const updated = { ...item, ...changes };
      store.set(id, updated);
      return Response.json(updated);
    }),
  };

  return { collection, member, store, runs: () => handlerRuns };
}

export function ctx<P extends Record<string, string>>(params: P) {
  return { params: Promise.resolve(params) };
}
