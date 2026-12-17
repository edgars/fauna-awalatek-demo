"use client";

import { useState } from "react";
import { ChevronsUpDownIcon, XIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Field } from "./field";
import { defaultLabel, type Option, type OptionRow, useOptions } from "./use-options";

/**
 * Campo `multiselect`: mismo origen que `Lookup`, con casillas y un `Badge` por elegido; entrega
 * la lista de ids.
 */
export function MultiSelect({
  id,
  label,
  endpoint,
  value,
  onChange,
  getLabel = defaultLabel,
  required,
  error,
  disabled,
  placeholder = "Seleccionar…",
}: {
  id: string;
  label: string;
  endpoint: string;
  /** Elegidos con su rótulo (la change los trae con el registro). */
  value: Option[];
  onChange: (value: Option[]) => void;
  getLabel?: (row: OptionRow) => string;
  required?: boolean;
  error?: string | null;
  disabled?: boolean;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const { options, loading } = useOptions(endpoint, query, open, getLabel);
  const chosen = new Set(value.map((o) => String(o.id)));

  const toggle = (option: Option) => {
    onChange(chosen.has(String(option.id)) ? value.filter((o) => String(o.id) !== String(option.id)) : [...value, option]);
  };

  return (
    <Field id={id} label={label} required={required} error={error}>
      {(control) => (
        <div className="flex w-full max-w-md flex-col gap-2">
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
              <span className="truncate text-muted-foreground">
                {value.length ? `${value.length} seleccionado(s)` : placeholder}
              </span>
              <ChevronsUpDownIcon className="opacity-50" />
            </PopoverTrigger>
            <PopoverContent className="w-(--anchor-width) min-w-64 p-0" align="start">
              <Command shouldFilter={false}>
                <CommandInput placeholder="Buscar…" value={query} onValueChange={setQuery} />
                <CommandList>
                  {loading ? (
                    <div className="p-2 text-sm text-muted-foreground">Cargando…</div>
                  ) : (
                    <CommandEmpty>Sin resultados.</CommandEmpty>
                  )}
                  <CommandGroup>
                    {options.map((option) => (
                      <CommandItem key={option.id} value={String(option.id)} onSelect={() => toggle(option)}>
                        <Checkbox checked={chosen.has(String(option.id))} tabIndex={-1} aria-hidden="true" />
                        {option.label}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
          {value.length ? (
            <ul className="flex flex-wrap gap-1" aria-label={`${label} seleccionados`}>
              {value.map((option) => (
                <li key={option.id}>
                  <Badge variant="secondary" className="gap-1">
                    {option.label}
                    <button
                      type="button"
                      className="rounded-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                      aria-label={`Quitar ${option.label}`}
                      disabled={disabled}
                      onClick={() => toggle(option)}
                    >
                      <XIcon className="size-3" />
                    </button>
                  </Badge>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      )}
    </Field>
  );
}
