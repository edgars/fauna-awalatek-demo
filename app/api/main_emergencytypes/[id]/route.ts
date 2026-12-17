import { withApi } from "@/lib/api/handler";
import { toDto } from "@/lib/emergency-types";
import {
  deleteEmergencyType,
  findEmergencyType,
  parseId,
  updateEmergencyType,
} from "@/lib/emergency-types-service";

// API de pantalla de un tipo de emergencia (003). Solo personal (D-06, D-003-05).
type Params = { id: string };
const METHODS = ["GET", "PATCH", "DELETE"];

export const GET = withApi<Params>(async (_request, { params }) => {
  // TODO(035): requireStaff — D-06: solo isStaff/isSuperuser (401 sin sesión, 403 sin personal).
  const id = parseId((await params).id);
  return Response.json(toDto(await findEmergencyType(id)));
}, { methods: METHODS });

export const PATCH = withApi<Params>(
  async (request, { params }) => {
    // TODO(035): requireStaff — D-06: solo isStaff/isSuperuser (401 sin sesión, 403 sin personal).
    const id = parseId((await params).id);
    return Response.json(toDto(await updateEmergencyType(id, request)));
  },
  { multipart: true, methods: METHODS },
);

export const DELETE = withApi<Params>(async (_request, { params }) => {
  // TODO(035): requireStaff — D-06: solo isStaff/isSuperuser (401 sin sesión, 403 sin personal).
  const id = parseId((await params).id);
  await deleteEmergencyType(id);
  return new Response(null, { status: 204 });
}, { methods: METHODS });
