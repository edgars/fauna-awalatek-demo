import { withApi } from "@/lib/api/handler";
import { jsonResponse } from "@/lib/api/errors";
import { getDb } from "@/lib/db";
import { z } from "@/lib/zod";
import { readBody } from "@/lib/auth/body";
import { issueTokens, NO_ACTIVE_ACCOUNT_MESSAGE } from "@/lib/auth/jwt";
import { verifyPassword } from "@/lib/auth/password";

// POST /api/main/login/ — TokenObtainPairView del legado (A-035-02): pública, {email, password}
// → 200 {refresh, access}; credencial errónea o usuario inactivo → 401 (D-035-01). El JWT no
// mira grupos (cualquier usuario activo, como simplejwt).
const required = { error: (issue: { input: unknown }) => (issue.input === undefined ? "Este campo es requerido." : undefined) };
const schema = z.object({
  email: z.string(required).min(1, { error: "Este campo no puede estar en blanco." }),
  password: z.string(required).min(1, { error: "Este campo no puede estar en blanco." }),
});

export const POST = withApi(
  async (request) => {
    const { email, password } = schema.parse(await readBody(request));
    const db = getDb();
    const user = await db.usersUser.findUnique({ where: { email } });
    const valid = user !== null && (await verifyPassword(user.password, password)) && user.isActive;
    if (!user || !valid) {
      return jsonResponse({ detail: NO_ACTIVE_ACCOUNT_MESSAGE }, 401, { "WWW-Authenticate": 'Bearer realm="api"' });
    }
    const tokens = await issueTokens(user, db);
    // UPDATE_LAST_LOGIN=True del legado.
    await db.usersUser.update({ where: { id: user.id }, data: { lastLogin: new Date() } });
    return Response.json(tokens);
  },
  { methods: ["POST"], form: true, multipart: true },
);
