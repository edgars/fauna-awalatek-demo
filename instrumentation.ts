// Se ejecuta una vez al arrancar el servidor: valida la configuración por entorno y falla
// nombrando la variable ausente (spec app-shell › Configuración por entorno).
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { loadEnv } = await import("./lib/env");
    loadEnv();
  }
}
