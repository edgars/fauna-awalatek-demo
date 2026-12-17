import { describe, expect, it } from "vitest";
import { isPublicPath, PUBLIC_PATHS } from "@/lib/auth/public-paths";

describe("rutas sin sesión (proxy.ts, A-035-06)", () => {
  it("/auth, /auth/*, /api/* y PUBLIC_PATHS no se redirigen; el resto sí", () => {
    expect(PUBLIC_PATHS).toEqual([]);
    for (const p of ["/auth", "/auth/logout", "/api/main/login/", "/api/health"]) expect(isPublicPath(p)).toBe(true);
    for (const p of ["/", "/authx", "/main_countries", "/apix"]) expect(isPublicPath(p)).toBe(false);
    expect(isPublicPath("/public/form/1", ["/public"])).toBe(true);
    expect(isPublicPath("/publico", ["/public"])).toBe(false);
  });
});
