"use client";

import { Button } from "@/components/ui/button";
import { formatNumber } from "@/lib/format";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

/** Paginación con "Página X de Y" y total de registros. */
export function PaginationBar({
  page,
  size,
  total,
  onPageChange,
  disabled = false,
}: {
  page: number;
  size: number;
  total: number;
  onPageChange: (page: number) => void;
  /** Bloquea el cambio de página (p. ej. mientras se guarda la lista, 003). */
  disabled?: boolean;
}) {
  const pages = Math.max(1, Math.ceil(total / size));
  return (
    <nav aria-label="Paginación" className="flex flex-wrap items-center justify-between gap-2 text-sm">
      <span className="text-muted-foreground">
        Total: <span className="tabular-nums">{formatNumber(total)}</span>
      </span>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled || page <= 1}
          onClick={() => onPageChange(page - 1)}
          aria-label="Página anterior"
        >
          <ChevronLeftIcon />
          <span className="hidden sm:inline">Anterior</span>
        </Button>
        <span className="tabular-nums">
          Página {page} de {pages}
        </span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled || page >= pages}
          onClick={() => onPageChange(page + 1)}
          aria-label="Página siguiente"
        >
          <span className="hidden sm:inline">Siguiente</span>
          <ChevronRightIcon />
        </Button>
      </div>
    </nav>
  );
}
