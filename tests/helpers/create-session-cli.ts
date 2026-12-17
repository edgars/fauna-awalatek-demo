import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../../generated/prisma/client";
import { createSessionCookie, type Role } from "./staff-session";

// Uso (e2e, vía tsx): tsx tests/helpers/create-session-cli.ts <DATABASE_URL> <staff|superuser|user>
// Imprime el valor del encabezado Cookie, o nada si la 035 todavía no creó sus tablas.
async function main() {
  const [url, role] = process.argv.slice(2);
  const db = new PrismaClient({ adapter: new PrismaBetterSqlite3({ url }) });
  try {
    const cookie = await createSessionCookie(db, role as Role);
    process.stdout.write(cookie ?? "");
  } finally {
    await db.$disconnect();
  }
}

void main();
