"use client";

import { Input } from "@/components/ui/input";
import { maskTimeInput, parseDateTimeInput } from "@/lib/format";
import { DateField, validateDate } from "./date-field";

export type DateTimeValue = { date: string; time: string };

/** Validador de `DateTimeField` (instante en America/Bogota). */
export function validateDateTime(value: unknown, required = false): string | undefined {
  const v = (value ?? { date: "", time: "" }) as DateTimeValue;
  if (!v.date && !v.time) return required ? "Este campo es obligatorio." : undefined;
  const dateError = validateDate(v.date, true);
  if (dateError) return dateError;
  const parsed = parseDateTimeInput(v.date, v.time);
  return parsed.ok ? undefined : parsed.error;
}

/** Campo `date-time`: fecha como `DateField` + hora `HH:mm`, interpretado en America/Bogota. */
export function DateTimeField({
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
  value: DateTimeValue;
  onChange: (value: DateTimeValue) => void;
  required?: boolean;
  error?: string | null;
  disabled?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-start gap-2">
      <DateField
        id={id}
        label={label}
        value={value.date}
        required={required}
        error={error}
        disabled={disabled}
        onChange={(date) => onChange({ ...value, date })}
      />
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${id}-time`} className="text-sm font-medium">
          Hora
        </label>
        <Input
          id={`${id}-time`}
          className="w-20"
          inputMode="numeric"
          placeholder="HH:mm"
          maxLength={5}
          disabled={disabled}
          value={value.time}
          onChange={(event) => onChange({ ...value, time: maskTimeInput(event.target.value) })}
        />
      </div>
    </div>
  );
}
