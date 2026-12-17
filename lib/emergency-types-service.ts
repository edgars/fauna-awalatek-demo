import { ZodError } from "zod";
import { NotFoundError, ValidationError, zodToFieldErrors, type FieldErrors } from "@/lib/api/errors";
import { readJson } from "@/lib/api/handler";
import { parsePatch } from "@/lib/api/patch";
import { getDb } from "@/lib/db";
import {
  emergencyTypePatchSchema,
  emergencyTypeSchema,
  REQUIRED_MESSAGE,
  type EmergencyTypeRecord,
  type PublicEmergencyType,
} from "@/lib/emergency-types";
import {
  absoluteMediaUrl,
  checkUpload,
  INVALID_IMAGE_MESSAGE,
  removeUpload,
  storeUpload,
  UploadError,
  type CheckedUpload,
} from "@/lib/media";

// Servicio de tipos de emergencia (003): lectura del cuerpo (multipart o JSON), validación con
// los mensajes del legado y escritura con los archivos en `emergencies/<id>/` (D-003-01).

const FILE_FIELDS = ["icon", "market"] as const;
type FileField = (typeof FILE_FIELDS)[number];

type ParsedBody = { fields: Record<string, unknown>; files: Partial<Record<FileField, unknown>> };

function mediaType(request: Request): string {
  return (request.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
}

/** Separa campos de texto y archivos; acepta `multipart/form-data` o `application/json`. */
async function readBody(request: Request): Promise<ParsedBody> {
  const fields: Record<string, unknown> = {};
  const files: Partial<Record<FileField, unknown>> = {};
  if (mediaType(request) === "multipart/form-data") {
    let form: FormData;
    try {
      form = await request.formData();
    } catch {
      throw new ValidationError({ non_field_errors: ["Cuerpo multipart mal formado."] });
    }
    for (const [key, value] of form) {
      if ((FILE_FIELDS as readonly string[]).includes(key)) files[key as FileField] = value;
      else fields[key] = value;
    }
    return { fields, files };
  }
  const body = await readJson(request);
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new ValidationError({ non_field_errors: ["Se esperaba un objeto JSON."] });
  }
  for (const [key, value] of Object.entries(body)) {
    if ((FILE_FIELDS as readonly string[]).includes(key)) files[key as FileField] = value;
    else fields[key] = value;
  }
  return { fields, files };
}

function isEmptyFile(value: unknown): boolean {
  if (value === undefined || value === null || value === "") return true;
  return value instanceof File && value.size === 0 && value.name === "";
}

/** Valida un archivo enviado; vacío → obligatorio, no imagen o > 5 MB → mensaje de `lib/media.ts`. */
async function checkFile(value: unknown): Promise<CheckedUpload | { error: string }> {
  if (isEmptyFile(value)) return { error: REQUIRED_MESSAGE };
  if (!(value instanceof File)) return { error: INVALID_IMAGE_MESSAGE };
  try {
    return await checkUpload(value);
  } catch (error) {
    if (error instanceof UploadError) return { error: error.message };
    throw error;
  }
}

function addZodErrors(target: FieldErrors, run: () => unknown): unknown {
  try {
    return run();
  } catch (error) {
    if (error instanceof ZodError) {
      Object.assign(target, zodToFieldErrors(error));
      return undefined;
    }
    throw error;
  }
}

export function parseId(raw: string): number {
  if (!/^\d+$/.test(raw)) throw new NotFoundError();
  const id = Number(raw);
  if (!Number.isSafeInteger(id)) throw new NotFoundError();
  return id;
}

export async function findEmergencyType(id: number): Promise<EmergencyTypeRecord> {
  const row = await getDb().emergencyType.findUnique({ where: { id } });
  if (!row) throw new NotFoundError();
  return row;
}

async function writeFiles(id: number, uploads: Partial<Record<FileField, CheckedUpload>>, written: string[]) {
  const paths: Partial<Record<FileField, string>> = {};
  for (const field of FILE_FIELDS) {
    const upload = uploads[field];
    if (!upload) continue;
    const relPath = await storeUpload(upload, `emergencies/${id}`);
    written.push(relPath);
    paths[field] = relPath;
  }
  return paths;
}

/**
 * Alta: valida todo antes de escribir; en una transacción crea la fila, guarda los archivos en
 * `emergencies/<id>/` (id real, A-003-04) y actualiza las rutas. Si algo falla, la transacción se
 * revierte y los archivos escritos se borran.
 */
export async function createEmergencyType(request: Request): Promise<EmergencyTypeRecord> {
  const { fields, files } = await readBody(request);
  const errors: FieldErrors = {};
  const data = addZodErrors(errors, () => emergencyTypeSchema.parse(fields)) as
    | ReturnType<typeof emergencyTypeSchema.parse>
    | undefined;
  const uploads: Partial<Record<FileField, CheckedUpload>> = {};
  for (const field of FILE_FIELDS) {
    const result = await checkFile(files[field]);
    if ("error" in result) errors[field] = [result.error];
    else uploads[field] = result;
  }
  if (Object.keys(errors).length > 0 || !data) throw new ValidationError(errors);

  const written: string[] = [];
  try {
    return await getDb().$transaction(async (tx) => {
      const row = await tx.emergencyType.create({ data: { ...data, icon: "", market: "" } });
      const paths = await writeFiles(row.id, uploads, written);
      return tx.emergencyType.update({ where: { id: row.id }, data: paths });
    });
  } catch (error) {
    await Promise.all(written.map((relPath) => removeUpload(relPath)));
    throw error;
  }
}

/**
 * Edición parcial (D-001-01): solo cambian los campos enviados. Un archivo nuevo se guarda en
 * `emergencies/<id>/` y el anterior queda en disco, como en el legado (A-003-04).
 */
export async function updateEmergencyType(id: number, request: Request): Promise<EmergencyTypeRecord> {
  await findEmergencyType(id);
  const { fields, files } = await readBody(request);
  const errors: FieldErrors = {};
  const changes = (addZodErrors(errors, () => parsePatch(emergencyTypePatchSchema, fields)) ?? {}) as Partial<
    ReturnType<typeof emergencyTypePatchSchema.parse>
  >;
  const uploads: Partial<Record<FileField, CheckedUpload>> = {};
  for (const field of FILE_FIELDS) {
    if (!(field in files)) continue;
    const result = await checkFile(files[field]);
    if ("error" in result) errors[field] = [result.error];
    else uploads[field] = result;
  }
  if (Object.keys(errors).length > 0) throw new ValidationError(errors);

  const written: string[] = [];
  try {
    const paths = await writeFiles(id, uploads, written);
    return await getDb().emergencyType.update({ where: { id }, data: { ...changes, ...paths } });
  } catch (error) {
    await Promise.all(written.map((relPath) => removeUpload(relPath)));
    throw error;
  }
}

/** Eliminación: borra la fila; los archivos quedan en disco como en el legado (A-003-04). */
export async function deleteEmergencyType(id: number): Promise<void> {
  await findEmergencyType(id);
  await getDb().emergencyType.delete({ where: { id } });
}

/** Representación de la API pública del legado: solo estos 7 campos, URLs absolutas (A-003-01). */
export function toPublic(record: EmergencyTypeRecord): PublicEmergencyType {
  return {
    id: record.id,
    name: record.name,
    icon: absoluteMediaUrl(record.icon),
    market: absoluteMediaUrl(record.market),
    area_1: record.area1,
    area_2: record.area2,
    area_3: record.area3,
  };
}
