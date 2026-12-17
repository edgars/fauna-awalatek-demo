// Locale y formatos (D-08, spec locale-and-formats). Todo formateo de la app pasa por aquí;
// nunca `toLocaleString` suelto.
export const LOCALE = "es-MX";
export const TIME_ZONE = "America/Bogota";
export const CURRENCY_PREFIX = "COL";
export const DATE_ERROR = "Fecha inválida. Use DD/MM/YYYY.";
export const TIME_ERROR = "Hora inválida. Use HH:mm.";

type DateInput = Date | string | number;

function toDate(value: DateInput): Date {
  if (value instanceof Date) return value;
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return new Date(`${value}T00:00:00Z`);
  }
  return new Date(value);
}

function parts(date: Date, timeZone: string, withTime: boolean): Record<string, string> {
  const formatter = new Intl.DateTimeFormat(LOCALE, {
    timeZone,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit", hourCycle: "h23" as const } : {}),
  });
  return Object.fromEntries(formatter.formatToParts(date).map((p) => [p.type, p.value]));
}

/**
 * Campo solo-fecha (guardado a medianoche UTC) → `DD/MM/YYYY`, formateado en UTC para no
 * mostrar el día anterior en America/Bogota (A-001-06).
 */
export function formatDate(value: DateInput | null | undefined): string {
  if (value === null || value === undefined || value === "") return "";
  const date = toDate(value);
  if (Number.isNaN(date.getTime())) return "";
  const p = parts(date, "UTC", false);
  return `${p.day}/${p.month}/${p.year}`;
}

/** Instante → `DD/MM/YYYY HH:mm` (24 h) en America/Bogota. */
export function formatDateTime(value: DateInput | null | undefined): string {
  if (value === null || value === undefined || value === "") return "";
  const date = toDate(value);
  if (Number.isNaN(date.getTime())) return "";
  const p = parts(date, TIME_ZONE, true);
  return `${p.day}/${p.month}/${p.year} ${p.hour}:${p.minute}`;
}

export function formatNumber(value: number | null | undefined, maximumFractionDigits = 2): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "";
  return new Intl.NumberFormat(LOCALE, { maximumFractionDigits }).format(value);
}

/** Importe → `COL 1,234.50`. */
export function formatMoney(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "";
  const number = new Intl.NumberFormat(LOCALE, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
  return `${CURRENCY_PREFIX} ${number}`;
}

export type ParseResult<T> = { ok: true; value: T } | { ok: false; error: string };

/** `DD/MM/YYYY` → fecha a medianoche UTC; rechaza fechas inexistentes (31/02). */
export function parseDateInput(text: string): ParseResult<Date> {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text.trim());
  if (!match) return { ok: false, error: DATE_ERROR };
  const [, dd, mm, yyyy] = match;
  const day = Number(dd);
  const month = Number(mm);
  const year = Number(yyyy);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    year < 1 ||
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return { ok: false, error: DATE_ERROR };
  }
  return { ok: true, value: date };
}

/** Desfase (ms) del huso respecto de UTC en el instante dado. */
function zoneOffsetMs(instant: Date, timeZone: string): number {
  const p = parts(instant, timeZone, true);
  const asUtc = Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day), Number(p.hour), Number(p.minute));
  const truncated = Math.floor(instant.getTime() / 60000) * 60000;
  return asUtc - truncated;
}

/** `DD/MM/YYYY` + `HH:mm` → instante interpretado en America/Bogota. */
export function parseDateTimeInput(dateText: string, timeText: string): ParseResult<Date> {
  const date = parseDateInput(dateText);
  if (!date.ok) return date;
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(timeText.trim());
  if (!match) return { ok: false, error: TIME_ERROR };
  const wallClock = date.value.getTime() + Number(match[1]) * 3_600_000 + Number(match[2]) * 60_000;
  const firstGuess = wallClock - zoneOffsetMs(new Date(wallClock), TIME_ZONE);
  const instant = wallClock - zoneOffsetMs(new Date(firstGuess), TIME_ZONE);
  return { ok: true, value: new Date(instant) };
}

/** Máscara `DD/MM/YYYY` mientras se escribe: solo dígitos, barras automáticas, máx. 10. */
export function maskDateInput(text: string): string {
  const digits = text.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

/** Máscara `HH:mm` mientras se escribe. */
export function maskTimeInput(text: string): string {
  const digits = text.replace(/\D/g, "").slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}:${digits.slice(2)}`;
}

/** Partes `DD/MM/YYYY` y `HH:mm` de un instante en America/Bogota (para los campos de edición). */
export function splitDateTime(value: DateInput | null | undefined): { date: string; time: string } {
  const text = formatDateTime(value);
  if (!text) return { date: "", time: "" };
  const [date, time] = text.split(" ");
  return { date, time };
}
