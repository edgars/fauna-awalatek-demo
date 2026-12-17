// Crea un usuario en la base del e2e con el mismo servicio de la app (createUser):
//   tsx tests/e2e/helpers/seed-user.ts '{"email":"…","password":"…","groups":["…"]}'
import { disconnectDb } from "@/lib/db";
import { createUser } from "@/lib/auth/users";

const input = JSON.parse(process.argv[2] ?? "{}");
createUser(input)
  .then((user) => process.stdout.write(JSON.stringify({ id: user.id, email: user.email, username: user.username })))
  .finally(() => disconnectDb());
