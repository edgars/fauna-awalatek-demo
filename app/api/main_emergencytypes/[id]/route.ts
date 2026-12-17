import { withApi } from "@/lib/api/handler";
import { requireEmergencyTypesStaff } from "@/lib/emergency-types-access";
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

export const GET = withApi<Params>(async (request, { params }) => {
  await requireEmergencyTypesStaff(request); // D-06
  const id = parseId((await params).id);
  return Response.json(toDto(await findEmergencyType(id)));
}, { methods: METHODS });

export const PATCH = withApi<Params>(
  async (request, { params }) => {
    await requireEmergencyTypesStaff(request); // D-06
    const id = parseId((await params).id);
    return Response.json(toDto(await updateEmergencyType(id, request)));
  },
  { multipart: true, methods: METHODS },
);

export const DELETE = withApi<Params>(async (request, { params }) => {
  await requireEmergencyTypesStaff(request); // D-06
  const id = parseId((await params).id);
  await deleteEmergencyType(id);
  return new Response(null, { status: 204 });
}, { methods: METHODS });
