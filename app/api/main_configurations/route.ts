import { readJson, withApi } from "@/lib/api/handler";
import { assertAdminApi } from "@/lib/api/admin-guard";
import { paginated, parseListQuery } from "@/lib/api/pagination";
import { getDb } from "@/lib/db";
import { configurationSchema, configurationSelect } from "@/lib/main-configurations/schema";

// API de pantalla de Configuraciones (002). Lista sin búsqueda ni filtros, orden `id` desc como
// el admin del legado (A-002-03); clave repetida aceptada (D-002-02).
const methods = ["GET", "POST"];

export const GET = withApi(
  async (request) => {
    await assertAdminApi(request);
    const query = parseListQuery(request.url);
    const db = getDb();
    const [items, total] = await Promise.all([
      db.mainConfiguration.findMany({
        select: configurationSelect,
        orderBy: { id: "desc" },
        skip: query.skip,
        take: query.take,
      }),
      db.mainConfiguration.count(),
    ]);
    return Response.json(paginated(items, total, query));
  },
  { methods },
);

export const POST = withApi(
  async (request) => {
    await assertAdminApi(request);
    const data = configurationSchema.parse(await readJson(request));
    const created = await getDb().mainConfiguration.create({ data, select: configurationSelect });
    return Response.json(created, { status: 201 });
  },
  { methods },
);

export const PUT = withApi(async () => new Response(null), { methods });
export const DELETE = PUT;
export const PATCH = PUT;
