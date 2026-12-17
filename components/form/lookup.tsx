"use client";

import { useState } from "react";
import { CheckIcon, ChevronsUpDownIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { Field } from "./field";
import { defaultLabel, type OptionRow, useOptions, useSelectedLabel } from "./use-options";

/**
 * Campo `lookup` (combobox `Popover` + `Command`): busca por `q` en `GET <endpoint>`, muestra el
 * nombre del registro (nunca el id) y entrega el id en `onChange`. Vacío si no es obligatorio.
 */
export function Lookup({
  id,
  label,
  endpoint,
  value,
  onChange,
  selectedLabel,
  getLabel = defaultLabel,
  required,
  error,
  disabled,
  placeholder = "Seleccionar…",
}: {
  id: string;
  label: string;
  endpoint: string;
  value: string | number | null;
  onChange: (id: string | number | null, label?: string) => void;
  selectedLabel?: string;
  getLabel?: (row: OptionRow) => string;
  required?: boolean;
  error?: string | null;
  disabled?: boolean;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  // Rótulo de la opción elegida aquí, atado al id elegido: si el valor cambia por fuera
  // (otro registro, reinicio del formulario), deja de valer y se usa el del valor actual.
  const [picked, setPicked] = useState<{ id: string; label: string } | undefined>();
  const { options, loading, error: loadError } = useOptions(endpoint, query, open, getLabel);
  const pickedLabel = picked && value !== null && picked.id === String(value) ? picked.label : undefined;
  const shown = useSelectedLabel(endpoint, value, pickedLabel ?? selectedLabel, getLabel);

  return (
    <Field id={id} label={label} required={required} error={error}>
      {(control) => (
        <div className="flex w-full max-w-md items-center gap-1">
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger
              render={
                <Button
                  {...control}
                  type="button"
                  variant="outline"
                  role="combobox"
                  aria-expanded={open}
                  disabled={disabled}
                  className="w-full justify-between font-normal"
                />
              }
            >
              <span className={cn("truncate", !shown && "text-muted-foreground")}>{shown ?? placeholder}</span>
              <ChevronsUpDownIcon className="opacity-50" />
            </PopoverTrigger>
            <PopoverContent className="w-(--anchor-width) min-w-64 p-0" align="start">
              <Command shouldFilter={false}>
                <CommandInput placeholder="Buscar…" value={query} onValueChange={setQuery} />
                <CommandList>
                  {loading ? (
                    <div className="p-2 text-sm text-muted-foreground">Cargando…</div>
                  ) : loadError ? (
                    <div className="p-2 text-sm text-destructive">No se pudieron cargar las opciones.</div>
                  ) : (
                    <CommandEmpty>Sin resultados.</CommandEmpty>
                  )}
                  <CommandGroup>
                    {options.map((option) => (
                      <CommandItem
                        key={option.id}
                        value={String(option.id)}
                        onSelect={() => {
                          setPicked({ id: String(option.id), label: option.label });
                          onChange(option.id, option.label);
                          setOpen(false);
                        }}
                      >
                        <CheckIcon className={cn(String(value) === String(option.id) ? "opacity-100" : "opacity-0")} />
                        {option.label}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
          {!required && value !== null && value !== "" ? (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Quitar ${label}`}
              disabled={disabled}
              onClick={() => {
                setPicked(undefined);
                onChange(null);
              }}
            >
              <XIcon />
            </Button>
          ) : null}
        </div>
      )}
    </Field>
  );
}
