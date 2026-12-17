import { NextResponse, type NextRequest } from "next/server";

// Modo degradado (scripts/start.mjs): si las migraciones no se aplicaron porque la base no
// se pudo abrir, las rutas normales no se habilitan; /api/health sigue respondiendo (503).
export function proxy(request: NextRequest) {
  if (process.env.DB_UNAVAILABLE === "1" && request.nextUrl.pathname !== "/api/health") {
    return NextResponse.json({ detail: "Servicio no disponible." }, { status: 503 });
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
