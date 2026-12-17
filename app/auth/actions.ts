"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { FORBIDDEN_MESSAGE } from "@/components/states/forbidden-state";
import { getDb } from "@/lib/db";
import { INVALID_CREDENTIALS_MESSAGE, SESSION_COOKIE } from "@/lib/auth/constants";
import { verifyPassword } from "@/lib/auth/password";
import { createSession, sessionCookieOptions } from "@/lib/auth/session";
import { canUseWeb, findUserByEmail } from "@/lib/auth/users";

export type LoginState = { error: string | null };

/**
 * Login web (`users/views.py` del legado): el campo "Nombre de usuario" se compara con el email;
 * éxito → sesión, lastLogin y redirección siempre a `/` (ignora `next`, A-035-05).
 */
export async function login(_previous: LoginState, formData: FormData): Promise<LoginState> {
  const email = formData.get("username");
  const password = formData.get("password");
  const user = typeof email === "string" && email !== "" ? await findUserByEmail(email) : null;
  const valid =
    user !== null && typeof password === "string" && user.isActive && (await verifyPassword(user.password, password));

  if (!user || !valid) {
    // RK-ec0f561f4dbd: email inexistente, contraseña errónea o usuario inactivo.
    return { error: INVALID_CREDENTIALS_MESSAGE };
  }

  // RK-44f00407de5a: solo "Administrador de Empresa" o isStaff/isSuperuser entran (D-05); sin sesión.
  if (!canUseWeb(user)) {
    return { error: FORBIDDEN_MESSAGE };
  }

  const db = getDb();
  const session = await createSession(user.id, db);
  await db.usersUser.update({ where: { id: user.id }, data: { lastLogin: new Date() } });
  const store = await cookies();
  store.set(SESSION_COOKIE, session.token, sessionCookieOptions(session.expiresAt));
  redirect("/");
}
