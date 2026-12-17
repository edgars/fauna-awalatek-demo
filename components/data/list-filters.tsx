"use client";

import { Input } from "@/components/ui/input";
import { SearchIcon } from "lucide-react";

/** Fila de filtros encima de la tabla: búsqueda `q` y los filtros propios de la change. */
export function ListFilters({
  search,
  onSearchChange,
  searchPlaceholder = "Buscar…",
  children,
}: {
  search?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  children?: React.ReactNode;
}) {
  return (
    <div role="search" className="flex flex-wrap items-end gap-2">
      {onSearchChange ? (
        <div className="relative w-full sm:w-72">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Buscar"
            placeholder={searchPlaceholder}
            className="pl-8"
            value={search ?? ""}
            onChange={(event) => onSearchChange(event.target.value)}
          />
        </div>
      ) : null}
      {children}
    </div>
  );
}
