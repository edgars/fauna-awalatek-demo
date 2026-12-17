"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api/client";
import type { Page } from "@/lib/api/page";

export type Option = { id: string | number; label: string };
export type OptionRow = { id: string | number } & Record<string, unknown>;

/** Texto explícito cuando el registro no trae un nombre resoluble (nunca se muestra el id). */
export const MISSING_LABEL = "Sin nombre";

/**
 * Rótulo por defecto: `name`, `label` o `title` (el `__str__` habitual del legado). Si el
 * nombre del legado es otro campo (p. ej. `header_title`), la change pasa `getLabel`.
 * El id nunca se usa como nombre: sin rótulo se muestra "Sin nombre".
 */
export function defaultLabel(row: OptionRow): string {
  for (const key of ["name", "label", "title"] as const) {
    const value = row[key];
    if (typeof value === "string" && value.trim()) return value;
  }
  return MISSING_LABEL;
}

/** Aplica `getLabel` y garantiza un texto no vacío distinto del id. */
export function resolveLabel(row: OptionRow, getLabel: (row: OptionRow) => string = defaultLabel): string {
  const value = getLabel(row);
  return typeof value === "string" && value.trim() ? value : MISSING_LABEL;
}

/** Busca opciones por `q` en `GET <endpoint>` (hasta 20). */
export function useOptions(
  endpoint: string,
  query: string,
  enabled: boolean,
  getLabel: (row: OptionRow) => string = defaultLabel,
) {
  const [options, setOptions] = useState<Option[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    const params = new URLSearchParams({ size: "20" });
    if (query.trim()) params.set("q", query.trim());
    const timer = setTimeout(() => {
      setLoading(true);
      setError(false);
      apiFetch<Page<OptionRow>>(`${endpoint}?${params}`, { signal: controller.signal })
        .then((page) => setOptions(page.items.map((row) => ({ id: row.id, label: resolveLabel(row, getLabel) }))))
        .catch(() => {
          if (!controller.signal.aborted) setError(true);
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });
    }, 200);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [endpoint, query, enabled, getLabel]);

  return { options, loading, error };
}

/** Rótulo del registro elegido: el conocido o `GET <endpoint>/:id`. */
export function useSelectedLabel(
  endpoint: string,
  value: string | number | null | undefined,
  known: string | undefined,
  getLabel: (row: OptionRow) => string = defaultLabel,
) {
  const [fetched, setFetched] = useState<{ key: string; label: string } | null>(null);
  const empty = value === null || value === undefined || value === "";
  const key = empty ? "" : `${endpoint}/${String(value)}`;

  useEffect(() => {
    if (empty || known !== undefined) return;
    const controller = new AbortController();
    apiFetch<OptionRow>(`${endpoint}/${encodeURIComponent(String(value))}`, { signal: controller.signal })
      .then((row) => setFetched({ key, label: resolveLabel(row, getLabel) }))
      .catch(() => undefined);
    return () => controller.abort();
  }, [endpoint, value, known, getLabel, empty, key]);

  if (empty) return undefined;
  if (known !== undefined) return known;
  return fetched?.key === key ? fetched.label : undefined;
}
