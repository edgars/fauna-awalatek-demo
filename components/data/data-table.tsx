"use client";

import { useEffect, useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EmptyState } from "@/components/states/empty-state";
import { ErrorState } from "@/components/states/error-state";
import { ForbiddenState } from "@/components/states/forbidden-state";
import { LoadingState } from "@/components/states/loading-state";
import { apiFetch, ApiRequestError } from "@/lib/api/client";
import { DEFAULT_PAGE_SIZE, type Page } from "@/lib/api/page";
import { cn } from "@/lib/utils";
import { ListFilters } from "./list-filters";
import { PaginationBar } from "./pagination-bar";

export type Column<T> = {
  id: string;
  header: string;
  cell: (row: T) => React.ReactNode;
  /** Números e importes a la derecha. */
  align?: "left" | "right";
  className?: string;
};

type TableProps<T> = {
  columns: Column<T>[];
  rows: T[];
  getRowKey: (row: T) => string | number;
  caption?: string;
};

/** Tabla con desplazamiento horizontal propio (no rompe la página a 390 px). */
export function DataTable<T>({ columns, rows, getRowKey, caption }: TableProps<T>) {
  return (
    <div className="w-full overflow-x-auto rounded-md border" data-testid="data-table">
      <Table>
        {caption ? <caption className="sr-only">{caption}</caption> : null}
        <TableHeader>
          <TableRow>
            {columns.map((col) => (
              <TableHead key={col.id} className={cn(col.align === "right" && "text-right", col.className)}>
                {col.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={getRowKey(row)}>
              {columns.map((col) => (
                <TableCell
                  key={col.id}
                  className={cn(col.align === "right" && "text-right tabular-nums", col.className)}
                >
                  {col.cell(row)}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

type State<T> =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "forbidden" }
  | { status: "ready"; data: Page<T> };

/**
 * Lista que carga `GET <endpoint>?page&size&q&<filtros>` y trata los estados cargando, vacío,
 * error (con "Reintentar") y sin permiso. Filtros arriba, paginación abajo.
 */
export function ResourceTable<T>({
  endpoint,
  columns,
  getRowKey,
  caption,
  filters = {},
  searchable = false,
  searchPlaceholder,
  filterControls,
  emptyMessage,
  emptyAction,
  pageSize = DEFAULT_PAGE_SIZE,
}: Omit<TableProps<T>, "rows"> & {
  endpoint: string;
  filters?: Record<string, string | undefined>;
  searchable?: boolean;
  searchPlaceholder?: string;
  filterControls?: React.ReactNode;
  emptyMessage?: string;
  emptyAction?: React.ReactNode;
  pageSize?: number;
}) {
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [state, setState] = useState<State<T>>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const filterKey = JSON.stringify(filters);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ page: String(page), size: String(pageSize) });
    if (q.trim()) params.set("q", q.trim());
    for (const [key, value] of Object.entries(JSON.parse(filterKey) as Record<string, string | undefined>)) {
      if (value) params.set(key, value);
    }
    apiFetch<Page<T>>(`${endpoint}?${params}`, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setState({ status: "ready", data });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        if (error instanceof ApiRequestError && (error.status === 401 || error.status === 403)) {
          setState({ status: "forbidden" });
        } else {
          setState({ status: "error", message: "No se pudieron cargar los datos." });
        }
      });
    return () => controller.abort();
  }, [endpoint, page, pageSize, q, filterKey, attempt]);

  const retry = () => {
    setState({ status: "loading" });
    setAttempt((n) => n + 1);
  };

  let body: React.ReactNode;
  if (state.status === "loading") body = <LoadingState />;
  else if (state.status === "forbidden") body = <ForbiddenState />;
  else if (state.status === "error") body = <ErrorState message={state.message} onRetry={retry} />;
  else if (state.data.items.length === 0) body = <EmptyState message={emptyMessage} action={emptyAction} />;
  else
    body = (
      <>
        <DataTable columns={columns} rows={state.data.items} getRowKey={getRowKey} caption={caption} />
        <PaginationBar
          page={state.data.page}
          size={state.data.size}
          total={state.data.total}
          onPageChange={(next) => {
            setState({ status: "loading" });
            setPage(next);
          }}
        />
      </>
    );

  return (
    <div className="flex flex-col gap-3">
      {searchable || filterControls ? (
        <ListFilters
          search={q}
          onSearchChange={
            searchable
              ? (value) => {
                  setState({ status: "loading" });
                  setQ(value);
                  setPage(1);
                }
              : undefined
          }
          searchPlaceholder={searchPlaceholder}
        >
          {filterControls}
        </ListFilters>
      ) : null}
      {body}
    </div>
  );
}
