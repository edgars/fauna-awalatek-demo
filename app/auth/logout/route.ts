import { clearSessionCookieHeader, destroySession, readSessionCookie } from "@/lib/auth/session";

// GET /auth/logout — enlace "Salir" del legado: borra la sesión y la cookie y vuelve a /auth.
export async function GET(request: Request): Promise<Response> {
  await destroySession(readSessionCookie(request));
  return new Response(null, {
    status: 302,
    headers: { Location: "/auth", "Set-Cookie": clearSessionCookieHeader(), "Cache-Control": "no-store" },
  });
}
