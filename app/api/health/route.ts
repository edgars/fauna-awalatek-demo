import { connection } from "next/server";
import { getDb } from "@/lib/db";

// GET /api/health: SELECT 1 en la base → 200 {"status":"ok"}; si falla → 503 {"status":"error"}.
// En modo degradado (scripts/start.mjs: migraciones no aplicadas, A-001-13/A-001-14) responde 503
// aunque la base acepte consultas.
export async function GET(): Promise<Response> {
  await connection();
  if (process.env.DB_UNAVAILABLE === "1") {
    return Response.json({ status: "error" }, { status: 503 });
  }
  try {
    await getDb().$queryRaw`SELECT 1`;
    return Response.json({ status: "ok" });
  } catch (error) {
    console.error("[health] base de datos inaccesible", error);
    return Response.json({ status: "error" }, { status: 503 });
  }
}
