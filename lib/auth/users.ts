import type { PrismaClient, UsersUser } from "@/generated/prisma/client";
import { ValidationError } from "@/lib/api/errors";
import { getDb } from "@/lib/db";
import { z } from "@/lib/zod";
import { COMPANY_ADMIN_GROUP } from "./constants";
import { hashPassword } from "./password";
import { deriveUsername } from "./username";

/** Usuario con los nombres de sus grupos (para `canUseWeb`). */
export type AuthUser = UsersUser & { groupNames: string[] };

/** Usuario sin `password`: lo único que sale por cualquier API. */
export type PublicUser = Omit<UsersUser, "password">;

export const EMAIL_TAKEN_MESSAGE = "A user with that email already exists.";

// Tamaños de users/migrations/0001_initial.py (A-035-07); sqlite no los impone.
const email = z.email().max(254);
const name = z.string().max(150);

const createSchema = z.object({
  email,
  password: z.string().min(1),
  firstName: name.optional(),
  lastName: name.optional(),
  isStaff: z.boolean().optional(),
  isSuperuser: z.boolean().optional(),
  isActive: z.boolean().optional(),
  sendNotifications: z.boolean().optional(),
  avatar: z.string().max(100).nullable().optional(),
});

const updateSchema = createSchema.partial().extend({ username: name.min(1).optional() });

export type CreateUserInput = z.input<typeof createSchema> & { groups?: string[] };
export type UpdateUserInput = z.input<typeof updateSchema>;

const withGroups = { groups: { include: { group: true } } } as const;

function toAuthUser<T extends UsersUser & { groups: { group: { name: string } }[] }>(user: T): AuthUser {
  const { groups, ...rest } = user;
  return { ...rest, groupNames: groups.map((g) => g.group.name) };
}

/** Rechaza un email ya usado por otro usuario (opcionalmente excluyendo `exceptId`). */
export async function assertEmailAvailable(
  value: string,
  exceptId?: number,
  db: PrismaClient = getDb(),
): Promise<void> {
  const existing = await db.usersUser.findUnique({ where: { email: value }, select: { id: true } });
  // RK-41e4971eabe4: el email es único entre usuarios (es el identificador de login).
  if (existing && existing.id !== exceptId) {
    throw new ValidationError({ email: [EMAIL_TAKEN_MESSAGE] });
  }
}

function isUniqueViolation(error: unknown): boolean {
  return typeof error === "object" && error !== null && (error as { code?: string }).code === "P2002";
}

/** Crea un usuario: valida tamaños, email único, username derivado y contraseña Argon2. */
export async function createUser(input: CreateUserInput, db: PrismaClient = getDb()): Promise<AuthUser> {
  const { groups = [], ...raw } = input;
  const data = createSchema.parse(raw);
  await assertEmailAvailable(data.email, undefined, db);
  const username = await deriveUsername(data.email, db);
  const password = await hashPassword(data.password);
  try {
    const user = await db.usersUser.create({
      data: {
        ...data,
        username,
        password,
        groups: {
          create: groups.map((groupName) => ({ group: { connect: { name: groupName } } })),
        },
      },
      include: withGroups,
    });
    return toAuthUser(user);
  } catch (error) {
    // Carrera entre dos altas con el mismo email: el índice único decide y se responde igual.
    if (isUniqueViolation(error)) await assertEmailAvailable(data.email, undefined, db);
    throw error;
  }
}

/** Edita un usuario; nunca deriva el username de nuevo (RK-d7e39dcc3424 solo al crear). */
export async function updateUser(id: number, input: UpdateUserInput, db: PrismaClient = getDb()): Promise<AuthUser> {
  const data = updateSchema.parse(input);
  if (data.email !== undefined) await assertEmailAvailable(data.email, id, db);
  const { password, ...rest } = data;
  const user = await db.usersUser.update({
    where: { id },
    data: { ...rest, ...(password !== undefined ? { password: await hashPassword(password) } : {}) },
    include: withGroups,
  });
  return toAuthUser(user);
}

export async function findUserByEmail(value: string, db: PrismaClient = getDb()): Promise<AuthUser | null> {
  const user = await db.usersUser.findUnique({ where: { email: value }, include: withGroups });
  return user ? toAuthUser(user) : null;
}

export async function findUserById(id: number, db: PrismaClient = getDb()): Promise<AuthUser | null> {
  const user = await db.usersUser.findUnique({ where: { id }, include: withGroups });
  return user ? toAuthUser(user) : null;
}

/** Quita `password` (y los datos internos de grupos); toda respuesta de usuario pasa por aquí. */
export function toPublicUser(user: UsersUser | AuthUser): PublicUser {
  return {
    id: user.id,
    lastLogin: user.lastLogin,
    isSuperuser: user.isSuperuser,
    username: user.username,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    isStaff: user.isStaff,
    isActive: user.isActive,
    dateJoined: user.dateJoined,
    avatar: user.avatar,
    sendNotifications: user.sendNotifications,
    created: user.created,
    modified: user.modified,
  };
}

/**
 * Quién entra en la web (D-05): grupo "Administrador de Empresa" o `isStaff`/`isSuperuser`.
 * El grupo "admin" solo no basta (`COMPANY_ADMIN_GROUPS` del legado).
 */
export function canUseWeb(user: Pick<AuthUser, "groupNames" | "isStaff" | "isSuperuser">): boolean {
  return user.isStaff || user.isSuperuser || user.groupNames.includes(COMPANY_ADMIN_GROUP);
}

export function isStaffUser(user: Pick<UsersUser, "isStaff" | "isSuperuser">): boolean {
  return user.isStaff || user.isSuperuser;
}
