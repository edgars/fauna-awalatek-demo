import { randomInt } from "node:crypto";
import type { PrismaClient } from "@/generated/prisma/client";
import { getDb } from "@/lib/db";

/**
 * Username derivado del email (`generate_username` del legado): parte local del email y, mientras
 * exista, un dígito aleatorio 0-9 más al final (`ana` → `ana7` → `ana73`). Solo se llama al crear
 * (`createUser`); editar nunca cambia el username.
 */
export async function deriveUsername(email: string, db: PrismaClient = getDb()): Promise<string> {
  let username = email.split("@")[0];
  // RK-d7e39dcc3424: mientras el username exista, se le añade un dígito aleatorio.
  while (await db.usersUser.findUnique({ where: { username }, select: { id: true } })) {
    username = `${username}${randomInt(10)}`;
  }
  return username;
}
