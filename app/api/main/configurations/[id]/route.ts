import { withApi } from "@/lib/api/handler";
import { NotFoundError } from "@/lib/api/errors";
import { getDb } from "@/lib/db";
import { publicConfigurationSelect } from "@/lib/main-configurations/schema";

// Detalle público (A-16, D-10): `{"key","value"}`; inexistente o no numérico → 404, como el
// `get_object_or_404` del DRF del legado.
const methods = ["GET"];

type Params = { id: string };

export const GET = withApi<Params>(
  async (_request, { params }) => {
    const { id } = await params;
    const value = /^\d+$/.test(id) ? Number(id) : NaN;
    if (!Number.isSafeInteger(value)) throw new NotFoundError();
    const row = await getDb().mainConfiguration.findUnique({
      where: { id: value },
      select: publicConfigurationSelect,
    });
    if (!row) throw new NotFoundError();
    return Response.json(row);
  },
  { methods },
);

const notAllowed = withApi<Params>(async () => new Response(null), { methods });
export const POST = notAllowed;
export const PUT = notAllowed;
export const PATCH = notAllowed;
export const DELETE = notAllowed;
