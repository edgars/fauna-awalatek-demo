// Guarda de personal de la API de pantalla de tipos de emergencia (D-06, D-003-05). Los cinco
// handlers de `app/api/main_emergencytypes` la llaman, así la integración con la 035 se hace en un
// solo punto. tests/api/emergency-types-access.test.ts prueba los cinco con sesiones reales.
export async function requireEmergencyTypesStaff(request: Request): Promise<void> {
  // TODO(035): requireStaff — `await requireApiStaff(request)` de lib/auth/guards.ts (401 sin sesión,
  // 403 sin personal) y añadir "/media/" a PUBLIC_PATHS de lib/auth/public-paths.ts.
  void request;
}
