"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Loader2Icon } from "lucide-react";
import { DataTable, type Column } from "@/components/data/data-table";
import { PaginationBar } from "@/components/data/pagination-bar";
import { EmptyState } from "@/components/states/empty-state";
import { ErrorState } from "@/components/states/error-state";
import { ForbiddenState } from "@/components/states/forbidden-state";
import { LoadingState } from "@/components/states/loading-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiFetch, ApiRequestError } from "@/lib/api/client";
import { DEFAULT_PAGE_SIZE, type Page } from "@/lib/api/page";
import {
  AREA_FIELDS,
  defaultMarkerPath,
  FIELD_LABELS,
  NAME_MAX,
  parseArea,
  validateArea,
  validateName,
  type EmergencyTypeDto,
} from "@/lib/emergency-types";
import { API, LIST_HREF } from "./emergency-type-form";

// Lista de tipos de emergencia (003): orden `-id`, sin búsqueda ni filtros (A-003-02), con
// `name` y las tres áreas editables en la propia lista y un único "Guardar" (A-003-03).
const EDITABLE = ["name", ...AREA_FIELDS] as const;
type Editable = (typeof EDITABLE)[number];
type RowEdits = Partial<Record<Editable, string>>;
type RowErrors = Partial<Record<Editable, string>>;

type State =
  | { status: "loading" }
  | { status: "error" }
  | { status: "forbidden" }
  | { status: "ready"; data: Page<EmergencyTypeDto> };

function original(row: EmergencyTypeDto, field: Editable): string {
  return field === "name" ? row.name : String(row[field]);
}

/** Solo los campos cambiados de una fila, listos para el `PATCH` JSON (D-001-01). */
export function rowChanges(row: EmergencyTypeDto, edits: RowEdits | undefined): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (!edits) return out;
  for (const field of EDITABLE) {
    const value = edits[field];
    if (value === undefined || value === original(row, field)) continue;
    if (field === "name") {
      out.name = value.trim();
    } else {
      const parsed = parseArea(value);
      out[field] = "value" in parsed ? parsed.value : value;
    }
  }
  return out;
}

function Thumb({ src, alt }: { src: string | null; alt: string }) {
  if (!src) return <span className="text-muted-foreground">-</span>;
  // eslint-disable-next-line @next/next/no-img-element -- archivo subido servido por /media
  return <img src={src} alt={alt} width={48} height={48} className="size-12 rounded object-contain" />;
}

export function EmergencyTypesList() {
  const [page, setPage] = useState(1);
  const [state, setState] = useState<State>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [edits, setEdits] = useState<Record<number, RowEdits>>({});
  const [errors, setErrors] = useState<Record<number, RowErrors>>({});
  const [saving, setSaving] = useState(false);
  const inFlight = useRef(false);
  // Página visible ahora: una respuesta de otra página (pedida antes de cambiar) no la sobrescribe
  // (revisión 2).
  const currentPage = useRef(page);
  useEffect(() => {
    currentPage.current = page;
  }, [page]);

  const load = useCallback(
    (signal?: AbortSignal) =>
      apiFetch<Page<EmergencyTypeDto>>(`${API}?page=${page}&size=${DEFAULT_PAGE_SIZE}`, { signal })
        .then((data) => {
          if (!signal?.aborted && currentPage.current === page) setState({ status: "ready", data });
        })
        .catch((error: unknown) => {
          if (signal?.aborted || currentPage.current !== page) return;
          if (error instanceof ApiRequestError && (error.status === 401 || error.status === 403)) {
            setState({ status: "forbidden" });
          } else {
            setState({ status: "error" });
          }
        }),
    [page],
  );

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load, attempt]);

  const rows = state.status === "ready" ? state.data.items : [];
  const changed = rows.filter((row) => Object.keys(rowChanges(row, edits[row.id])).length > 0);

  const setCell = (id: number, field: Editable, value: string) => {
    setEdits((prev) => ({ ...prev, [id]: { ...prev[id], [field]: value } }));
    setErrors((prev) => ({ ...prev, [id]: { ...prev[id], [field]: undefined } }));
  };

  const save = async () => {
    if (inFlight.current || changed.length === 0) return;
    // Como el formset del admin: si una celda no es válida no se guarda ninguna fila.
    const found: Record<number, RowErrors> = {};
    for (const row of changed) {
      const rowEdits = edits[row.id] ?? {};
      for (const field of EDITABLE) {
        const value = rowEdits[field];
        if (value === undefined) continue;
        const message = field === "name" ? validateName(value) : validateArea(value);
        if (message) found[row.id] = { ...found[row.id], [field]: message };
      }
    }
    if (Object.keys(found).length > 0) {
      setErrors(found);
      toast.error("Revise los campos marcados.");
      return;
    }
    inFlight.current = true;
    setSaving(true);
    const failed: Record<number, RowErrors> = {};
    let otherError = false;
    for (const row of changed) {
      try {
        await apiFetch(`${API}/${row.id}`, { method: "PATCH", json: rowChanges(row, edits[row.id]) });
      } catch (error) {
        const fields = error instanceof ApiRequestError ? error.fieldErrors : null;
        if (fields) {
          failed[row.id] = Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, v.join(" ")]));
        } else {
          otherError = true;
          failed[row.id] = {};
        }
      }
    }
    // Revisión 1, ítem 2: solo se descartan los borradores de las filas enviadas y guardadas; las
    // celdas quedan bloqueadas durante el envío, así que no hay cambios posteriores que perder.
    const saved = new Set(changed.map((row) => row.id).filter((id) => !(id in failed)));
    setErrors(failed);
    setEdits((prev) => Object.fromEntries(Object.entries(prev).filter(([id]) => !saved.has(Number(id)))));
    if (Object.keys(failed).length === 0) toast.success("Cambios guardados.");
    else toast.error(otherError ? "No se pudieron guardar todos los cambios." : "Revise los campos marcados.");
    await load();
    inFlight.current = false;
    setSaving(false);
  };

  const cellInput = (row: EmergencyTypeDto, field: Editable) => {
    const id = `${field}-${row.id}`;
    const error = errors[row.id]?.[field];
    const area = field !== "name";
    return (
      <div className="flex flex-col gap-1">
        <Input
          id={id}
          aria-label={`${FIELD_LABELS[field]} de ${row.name}`}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          maxLength={area ? undefined : NAME_MAX}
          inputMode={area ? "numeric" : undefined}
          className={area ? "w-28 text-right tabular-nums" : "w-56"}
          disabled={saving}
          value={edits[row.id]?.[field] ?? original(row, field)}
          onChange={(event) => setCell(row.id, field, event.target.value)}
        />
        {error ? (
          <p id={`${id}-error`} role="alert" className="text-xs text-destructive">
            {error}
          </p>
        ) : null}
      </div>
    );
  };

  const columns: Column<EmergencyTypeDto>[] = [
    {
      id: "id",
      header: "ID",
      align: "right",
      cell: (row) => (
        <Link href={`${LIST_HREF}/${row.id}/edit`} className="font-medium underline-offset-4 hover:underline">
          {row.id}
        </Link>
      ),
    },
    { id: "name", header: FIELD_LABELS.name, cell: (row) => cellInput(row, "name") },
    ...AREA_FIELDS.map((field) => ({
      id: field,
      header: FIELD_LABELS[field],
      align: "right" as const,
      cell: (row: EmergencyTypeDto) => cellInput(row, field),
    })),
    { id: "icon", header: FIELD_LABELS.icon, cell: (row) => <Thumb src={row.iconUrl} alt={row.name} /> },
    {
      id: "market",
      header: FIELD_LABELS.market,
      // Sin imagen de marcador, la imagen por defecto del color (`market_tag` del legado).
      cell: (row) => <Thumb src={row.marketUrl ?? defaultMarkerPath(row.markerColor)} alt={row.name} />,
    },
  ];

  const newAction = <Button render={<Link href={`${LIST_HREF}/new`} />}>Nuevo</Button>;

  if (state.status === "loading") return <LoadingState />;
  if (state.status === "forbidden") return <ForbiddenState />;
  if (state.status === "error") {
    return (
      <ErrorState
        onRetry={() => {
          setState({ status: "loading" });
          setAttempt((n) => n + 1);
        }}
      />
    );
  }
  if (state.data.items.length === 0) return <EmptyState message="No hay tipos de emergencia." action={newAction} />;

  return (
    <div className="flex flex-col gap-3">
      <DataTable columns={columns} rows={rows} getRowKey={(row) => row.id} caption="Tipos de Emergencia" />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button type="button" onClick={save} disabled={saving || changed.length === 0} aria-busy={saving}>
          {saving ? <Loader2Icon className="animate-spin" /> : null}
          {saving ? "Guardando…" : "Guardar"}
        </Button>
        <PaginationBar
          page={state.data.page}
          size={state.data.size}
          total={state.data.total}
          // Revisión 2: sin cambio de página mientras se guarda; vuelve a estar disponible al terminar.
          disabled={saving}
          onPageChange={(next) => {
            if (inFlight.current) return;
            currentPage.current = next;
            setState({ status: "loading" });
            setEdits({});
            setErrors({});
            setPage(next);
          }}
        />
      </div>
    </div>
  );
}
