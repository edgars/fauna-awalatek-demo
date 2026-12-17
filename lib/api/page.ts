// Constantes y tipos de la paginación que comparten servidor y pantallas (sin zod).
// D-001-02: `size` por defecto 100 (el del Django admin del legado), mínimo 1, máximo 100.
export const DEFAULT_PAGE_SIZE = 100;
export const MAX_PAGE_SIZE = 100;

export type Page<T> = { items: T[]; total: number; page: number; size: number };
