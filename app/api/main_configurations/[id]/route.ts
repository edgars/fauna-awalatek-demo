import { readJson, withApi } from "@/lib/api/handler";
import { assertAdminApi } from "@/lib/api/admin-guard";
import { NotFoundError } from "@/lib/api/errors";
import { parsePatch } from "@/lib/api/patch";
import { getDb } from "@/lib/db";
import { configurationSchema, configurationSelect } from "@/lib/main-configurations/schema";

// Registro de Configuraciones (002): GET, PATCH con solo lo enviado (D-001-01) y DELETE.
const methods = ["GET", "PATCH", "DELETE"];

type Params = { id: string };

async function parseId(params: Promise<Params>): Promise<number> {
  const { id } = await params;
  if (!/^\d+$/.test(id)) throw new NotFoundError();
  const value = Number(id);
  if (!Number.isSafeInteger(value)) throw new NotFoundError();
  return value;
}

async function findOr404(id: number) {
  const row = await getDb().mainConfiguration.findUnique({ where: { id }, select: configurationSelect });
  if (!row) throw new NotFoundError();
  return row;
}

export const GET = withApi<Params>(
  async (request, { params }) => {
    await assertAdminApi(request);
    return Response.json(await findOr404(await parseId(params)));
  },
  { methods },
);

export const PATCH = withApi<Params>(
  async (request, { params }) => {
    await assertAdminApi(request);
    const id = await parseId(params);
    await findOr404(id);
    const changes = parsePatch(configurationSchema, await readJson(request));
    const updated = await getDb().mainConfiguration.update({
      where: { id },
      data: changes,
      select: configurationSelect,
    });
    return Response.json(updated);
  },
  { methods },
);

export const DELETE = withApi<Params>(
  async (request, { params }) => {
    await assertAdminApi(request);
    const id = await parseId(params);
    await findOr404(id);
    await getDb().mainConfiguration.delete({ where: { id } });
    return new Response(null, { status: 204 });
  },
  { methods },
);

export const PUT = withApi<Params>(async () => new Response(null), { methods });
export const POST = PUT;
