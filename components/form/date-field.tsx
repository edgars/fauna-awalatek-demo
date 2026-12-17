"use client";

import { useState } from "react";
import { es } from "react-day-picker/locale";
import { CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { formatDate, maskDateInput, parseDateInput } from "@/lib/format";
import { Field } from "./field";

/** Validador del campo de fecha para `useEntityForm` (vacío permitido si no es obligatorio). */
export function validateDate(text: unknown, required = false): string | undefined {
  const value = typeof text === "string" ? text.trim() : "";
  if (!value) return required ? "Este campo es obligatorio." : undefined;
  const parsed = parseDateInput(value);
  return parsed.ok ? undefined : parsed.error;
}

/**
 * Campo `date`: `Input` con máscara `DD/MM/YYYY` (solo dígitos, barras automáticas, máx. 10)
 * y `Calendar` en español. El valor es el texto `DD/MM/YYYY`; `parseDateInput` lo convierte.
 */
export function DateField({
  id,
  label,
  value,
  onChange,
  required,
  error,
  disabled,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  error?: string | null;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [blurError, setBlurError] = useState<string | undefined>();
  const parsed = value ? parseDateInput(value) : null;
  const selected = parsed?.ok ? parsed.value : undefined;
  // El calendario trabaja con fechas locales; la fecha guardada es medianoche UTC.
  const localSelected = selected
    ? new Date(selected.getUTCFullYear(), selected.getUTCMonth(), selected.getUTCDate())
    : undefined;

  return (
    <Field id={id} label={label} required={required} error={error ?? blurError}>
      {(control) => (
        <div className="flex w-full max-w-48 items-center gap-1">
          <Input
            {...control}
            inputMode="numeric"
            autoComplete="off"
            placeholder="DD/MM/AAAA"
            maxLength={10}
            disabled={disabled}
            value={value}
            onChange={(event) => {
              setBlurError(undefined);
              onChange(maskDateInput(event.target.value));
            }}
            onBlur={() => setBlurError(validateDate(value, required))}
          />
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger
              render={
                <Button type="button" variant="outline" size="icon" disabled={disabled} aria-label="Abrir calendario" />
              }
            >
              <CalendarIcon />
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              <Calendar
                mode="single"
                locale={es}
                selected={localSelected}
                defaultMonth={localSelected}
                onSelect={(date) => {
                  if (date) {
                    onChange(formatDate(new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))));
                    setBlurError(undefined);
                  }
                  setOpen(false);
                }}
              />
            </PopoverContent>
          </Popover>
        </div>
      )}
    </Field>
  );
}
