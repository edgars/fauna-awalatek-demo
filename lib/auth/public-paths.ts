// Pantallas sin sesión (A-035-06): proxy.ts no redirige a /auth las rutas de esta lista.
// Cada entrada es un prefijo de ruta ("/public" cubre "/public" y "/public/…"). Otras changes
// la amplían con una línea nueva (041 formulario público, 024 páginas PECS…).
export const PUBLIC_PATHS: string[] = [];

function matches(pathname: string, prefix: string): boolean {
  const base = prefix.endsWith("/") ? prefix.slice(0, -1) : prefix;
  return pathname === base || pathname.startsWith(`${base}/`);
}

/** `true` si la ruta no exige sesión: /auth, /auth/*, /api/* (responden en su handler) y PUBLIC_PATHS. */
export function isPublicPath(pathname: string, publicPaths: readonly string[] = PUBLIC_PATHS): boolean {
  return ["/auth", "/api", ...publicPaths].some((prefix) => matches(pathname, prefix));
}
