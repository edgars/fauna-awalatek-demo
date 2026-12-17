// Punto único de acceso de administración de la API de pantalla de los registros (D-002-01, D-06).
// Toda ruta de un registro de "Administración" lo llama primero, dentro de `withApi`: rechaza
// lanzando `ApiError` (401/403), que `withApi` convierte en respuesta.

export async function assertAdminApi(request: Request): Promise<void> {
  // TODO(review): D-002-01 requireStaff de la 035 (401/403). Hasta que la change posterior a la
  // 035 cambie este cuerpo, no bloquea.
  void request;
}
