import { withApi } from "@/lib/api/handler";
import { getDb } from "@/lib/db";
import { toPublic } from "@/lib/emergency-types-service";

// API pública del legado (A-13, D-10, A-003-01): `GET /api/main/emergencies/` sin login
// (`AllowAny`), lista sin paginar en orden de id creciente; otro método → 405.
const handler = withApi(async () => {
  const rows = await getDb().emergencyType.findMany({ orderBy: { id: "asc" } });
  return Response.json(rows.map(toPublic));
}, { methods: ["GET"] });

export { handler as GET, handler as POST, handler as PUT, handler as PATCH, handler as DELETE };
