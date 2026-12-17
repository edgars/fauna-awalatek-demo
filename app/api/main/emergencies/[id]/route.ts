import { withApi } from "@/lib/api/handler";
import { findEmergencyType, parseId, toPublic } from "@/lib/emergency-types-service";

// API pública del legado: `GET /api/main/emergencies/{id}/` sin login; inexistente → 404.
const handler = withApi<{ id: string }>(async (_request, { params }) => {
  const id = parseId((await params).id);
  return Response.json(toPublic(await findEmergencyType(id)));
}, { methods: ["GET"] });

export { handler as GET, handler as POST, handler as PUT, handler as PATCH, handler as DELETE };
