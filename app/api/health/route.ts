import { connection } from "next/server";
import { getDb } from "@/lib/db";

// GET /api/health: SELECT 1 en la base → 200 {"status":"ok"}; si falla → 503 {"status":"error"}.
export async function GET(): Promise<Response> {
  await connection();
  try {
    await getDb().$queryRaw`SELECT 1`;
    return Response.json({ status: "ok" });
  } catch (error) {
    console.error("[health] base de datos inaccesible", error);
    return Response.json({ status: "error" }, { status: 503 });
  }
}
