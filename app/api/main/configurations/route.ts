import { withApi } from "@/lib/api/handler";
import { getDb } from "@/lib/db";
import { publicConfigurationSelect } from "@/lib/main-configurations/schema";

// API pública del app móvil en la ruta del legado (A-16, D-10): `main/api.py` ConfigurationView,
// ReadOnlyModelViewSet + AllowAny, campos `key`, `value`, sin paginación. Sin login ni
// `assertAdminApi`.
const methods = ["GET"];

export const GET = withApi(
  async () => {
    const items = await getDb().mainConfiguration.findMany({
      select: publicConfigurationSelect,
      orderBy: { id: "asc" },
    });
    return Response.json(items);
  },
  { methods },
);

const notAllowed = withApi(async () => new Response(null), { methods });
export const POST = notAllowed;
export const PUT = notAllowed;
export const PATCH = notAllowed;
export const DELETE = notAllowed;
