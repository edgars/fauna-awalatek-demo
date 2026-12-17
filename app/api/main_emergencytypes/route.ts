import { withApi } from "@/lib/api/handler";
import { requireEmergencyTypesStaff } from "@/lib/emergency-types-access";
import { paginated, parseListQuery, parseOrdering } from "@/lib/api/pagination";
import { getDb } from "@/lib/db";
import { toDto } from "@/lib/emergency-types";
import { createEmergencyType } from "@/lib/emergency-types-service";

// API de pantalla de tipos de emergencia (003). Solo personal (D-06, D-003-05).
const ORDERING = ["id", "name", "area1", "area2", "area3"] as const;

export const GET = withApi(async (request) => {
  await requireEmergencyTypesStaff(request); // D-06
  const query = parseListQuery(request.url);
  // A-003-02: sin búsqueda en la pantalla; `q` en `name` por la convención de la API (001).
  const where = query.q ? { name: { contains: query.q } } : {};
  const db = getDb();
  const [items, total] = await Promise.all([
    db.emergencyType.findMany({
      where,
      // Sin `ordering`, `-id` como el changelist del admin (A-003-02).
      orderBy: [parseOrdering(query.ordering, ORDERING, { field: "id", direction: "desc" }), { id: "desc" }],
      skip: query.skip,
      take: query.take,
    }),
    db.emergencyType.count({ where }),
  ]);
  return Response.json(paginated(items.map(toDto), total, query));
}, { methods: ["GET", "POST"] });

export const POST = withApi(
  async (request) => {
    await requireEmergencyTypesStaff(request); // D-06
    const created = await createEmergencyType(request);
    return Response.json(toDto(created), { status: 201 });
  },
  { multipart: true, methods: ["GET", "POST"] },
);
