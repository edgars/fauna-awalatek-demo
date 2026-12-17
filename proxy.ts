import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/auth/constants";
import { isPublicPath } from "@/lib/auth/public-paths";

// Modo degradado (scripts/start.mjs): si las migraciones no se aplicaron porque la base no
// se pudo abrir, las rutas normales no se habilitan; /api/health sigue respondiendo (503).
export function proxy(request: NextRequest) {
  if (process.env.DB_UNAVAILABLE === "1" && request.nextUrl.pathname !== "/api/health") {
    return NextResponse.json({ detail: "Servicio no disponible." }, { status: 503 });
  }
  // D-035-03: la API acepta la barra final del legado; las pantallas siguen redirigiendo (308) a
  // la forma sin barra, como hacía Next antes de skipTrailingSlashRedirect.
  const { pathname, search } = request.nextUrl;
  if (pathname.length > 1 && pathname.endsWith("/") && !pathname.startsWith("/api/")) {
    return NextResponse.redirect(new URL((pathname.replace(/\/+$/, "") || "/") + search, request.url), 308);
  }
  // 035 (A-035-06): chequeo barato de la cookie; la validación real la hacen los layouts
  // (requireUser/requireStaff) y cada route handler (requireApiUser).
  if (!isPublicPath(pathname) && !request.cookies.get(SESSION_COOKIE)?.value) {
    const url = request.nextUrl.clone();
    url.pathname = "/auth";
    url.search = `?next=${encodeURIComponent(pathname + search)}`;
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
