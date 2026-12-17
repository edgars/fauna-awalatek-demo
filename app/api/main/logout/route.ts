import { withApi } from "@/lib/api/handler";
import { getDb } from "@/lib/db";
import { readBody } from "@/lib/auth/body";
import { requireBearerUser } from "@/lib/auth/guards";
import { blacklist, verifyRefresh } from "@/lib/auth/jwt";

// POST /api/main/logout/ — LogoutAPIView del legado (A-035-04): exige Bearer, sin cookie (401 / 452
// por la guarda), pone `refresh_token` en la blacklist → 200 {"detail": "Sesión cerrada correctamente"};
// campo ausente, token inválido, expirado o ya en blacklist → 400 sin cuerpo (`except Exception`).
export const POST = withApi(
  async (request) => {
    // Solo Bearer, como el legado (JWT exclusivo): la cookie de sesión web no autentica aquí.
    await requireBearerUser(request);
    const db = getDb();
    try {
      const body = await readBody(request);
      const token = body.refresh_token;
      if (typeof token !== "string") throw new Error("refresh_token ausente");
      const claims = await verifyRefresh(token, db);
      // 200 solo si esta petición revocó el refresh; si un logout o una rotación concurrentes
      // lo revocaron entre la verificación y aquí, es un token ya en blacklist → 400.
      if (!(await blacklist(claims.jti, db))) throw new Error("refresh ya revocado");
    } catch {
      return new Response(null, { status: 400 });
    }
    return Response.json({ detail: "Sesión cerrada correctamente" });
  },
  { methods: ["POST"], form: true, multipart: true },
);
