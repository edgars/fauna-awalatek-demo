// Primer acceso (D-31), equivalente a `createsuperuser` de Django:
//   npm run create-superuser -- --email admin@x.co --password '...'
// Sin argumentos, pregunta email y contraseña. Usa DATABASE_URL (y .env si existe).
import { existsSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { ValidationError } from "@/lib/api/errors";
import { disconnectDb, getDb } from "@/lib/db";
import { createUser, type AuthUser } from "@/lib/auth/users";

/** Crea el usuario con isStaff e isSuperuser (aplica RK-41e4971eabe4 y RK-d7e39dcc3424 vía createUser). */
export function createSuperuser(input: { email: string; password: string }): Promise<AuthUser> {
  return createUser({ ...input, isStaff: true, isSuperuser: true }, getDb());
}

function argument(args: string[], name: string): string | undefined {
  const index = args.indexOf(`--${name}`);
  if (index !== -1) return args[index + 1];
  const inline = args.find((a) => a.startsWith(`--${name}=`));
  return inline?.slice(name.length + 3);
}

async function main(args: string[]) {
  if (existsSync(".env")) process.loadEnvFile(".env");
  let email = argument(args, "email");
  let password = argument(args, "password");
  if (!email || !password) {
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    email ||= (await rl.question("Correo electrónico: ")).trim();
    password ||= await rl.question("Contraseña: ");
    rl.close();
  }
  try {
    const user = await createSuperuser({ email, password });
    console.log(`Superusuario creado: ${user.email} (usuario "${user.username}").`);
  } catch (error) {
    if (error instanceof ValidationError) {
      for (const [field, messages] of Object.entries(error.fields)) console.error(`${field}: ${messages.join(" ")}`);
    } else if (error && typeof error === "object" && "issues" in error) {
      console.error((error as { issues: { path: PropertyKey[]; message: string }[] }).issues.map((i) => `${String(i.path[0])}: ${i.message}`).join("\n"));
    } else {
      console.error(error instanceof Error ? error.message : error);
    }
    process.exitCode = 1;
  } finally {
    await disconnectDb();
  }
}

if (process.argv[1]?.replaceAll("\\", "/").endsWith("scripts/create-superuser.ts")) {
  void main(process.argv.slice(2));
}
