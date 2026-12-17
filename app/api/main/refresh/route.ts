import { withApi } from "@/lib/api/handler";
import { getDb } from "@/lib/db";
import { z } from "@/lib/zod";
import { readBody } from "@/lib/auth/body";
import { InvalidTokenError, rotateRefresh, tokenNotValidResponse, verifyRefresh } from "@/lib/auth/jwt";

// POST /api/main/refresh/ — TokenRefreshView con ROTATE_REFRESH_TOKENS y BLACKLIST_AFTER_ROTATION
// (A-035-03): {refresh} → 200 {access, refresh}; el usado pasa a la blacklist; inválido,
// expirado, en blacklist o de usuario inactivo → 452 "token_not_valid".
const required = { error: (issue: { input: unknown }) => (issue.input === undefined ? "Este campo es requerido." : undefined) };
const schema = z.object({ refresh: z.string(required).min(1, { error: "Este campo no puede estar en blanco." }) });

export const POST = withApi(
  async (request) => {
    const { refresh } = schema.parse(await readBody(request));
    const db = getDb();
    try {
      const claims = await verifyRefresh(refresh, db);
      const user = await db.usersUser.findUnique({ where: { id: claims.user_id } });
      if (!user || !user.isActive) throw new InvalidTokenError("user");
      // Blacklist del usado + registro del nuevo en una sola transacción de un solo uso.
      const tokens = await rotateRefresh(claims, user, db);
      return Response.json({ access: tokens.access, refresh: tokens.refresh });
    } catch (error) {
      if (error instanceof InvalidTokenError) return tokenNotValidResponse();
      throw error;
    }
  },
  { methods: ["POST"], form: true, multipart: true },
);
