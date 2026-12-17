import { hash, verify } from "@node-rs/argon2";

// Contraseñas solo como hash Argon2 (argon2id, el algoritmo por defecto de @node-rs/argon2),
// como el PASSWORD_HASHERS del legado. Único punto de hash y verificación.

export function hashPassword(plain: string): Promise<string> {
  return hash(plain);
}

/** `false` también si el hash guardado no es un hash Argon2 válido. */
export async function verifyPassword(stored: string, plain: string): Promise<boolean> {
  try {
    return await verify(stored, plain);
  } catch {
    return false;
  }
}
