"use client";

import Link from "next/link";
import { ResourceTable, type Column } from "@/components/data/data-table";
import type { Configuration } from "@/lib/main-configurations/schema";

// Lista de Configuraciones: "Clave" y "Valor", sin búsqueda ni filtros (A-002-03), orden `id`
// desc dado por la API; cada fila abre la edición.
const columns: Column<Configuration>[] = [
  {
    id: "key",
    header: "Clave",
    cell: (row) => (
      <Link
        href={`/main_configurations/${row.id}/edit`}
        className="font-medium underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-none"
      >
        {row.key}
      </Link>
    ),
  },
  { id: "value", header: "Valor", cell: (row) => <span className="break-all">{row.value}</span> },
];

export function ConfigurationList() {
  return (
    <ResourceTable<Configuration>
      endpoint="/api/main_configurations"
      columns={columns}
      getRowKey={(row) => row.id}
      caption="Configuraciones"
      emptyMessage="No hay configuraciones."
    />
  );
}
