import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "@/generated/prisma/client";

// Cliente Prisma único por URL de base (singleton también en desarrollo, para no abrir
// una conexión por recarga). La URL sale de DATABASE_URL.
const globalForDb = globalThis as unknown as {
  faunaDb?: { url: string; client: PrismaClient };
};

export function getDb(): PrismaClient {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL no está definida (ver .env.example).");
  }
  const cached = globalForDb.faunaDb;
  if (cached && cached.url === url) {
    return cached.client;
  }
  if (cached) {
    void cached.client.$disconnect();
  }
  const client = new PrismaClient({ adapter: new PrismaBetterSqlite3({ url }) });
  globalForDb.faunaDb = { url, client };
  return client;
}

/** Cierra el cliente actual (pruebas). */
export async function disconnectDb(): Promise<void> {
  const cached = globalForDb.faunaDb;
  globalForDb.faunaDb = undefined;
  if (cached) {
    await cached.client.$disconnect();
  }
}
