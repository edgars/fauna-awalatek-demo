import { getDb } from "@/lib/db";
import { createUser, type CreateUserInput } from "@/lib/auth/users";
import { COMPANY_ADMIN_GROUP } from "@/lib/auth/constants";

let counter = 0;

/** Email único por prueba (la base se comparte dentro de un archivo). */
export function uniqueEmail(prefix = "user"): string {
  counter += 1;
  return `${prefix}${counter}.${Date.now()}@x.co`;
}

export const PASSWORD = "secreta123";

export function makeUser(input: Partial<CreateUserInput> = {}) {
  return createUser({ email: uniqueEmail(), password: PASSWORD, ...input }, getDb());
}

export function makeCompanyAdmin(input: Partial<CreateUserInput> = {}) {
  return makeUser({ groups: [COMPANY_ADMIN_GROUP], ...input });
}

export function jsonRequest(url: string, body: unknown, headers: Record<string, string> = {}): Request {
  return new Request(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
}
