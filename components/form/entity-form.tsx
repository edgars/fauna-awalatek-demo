"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { Loader2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ApiRequestError } from "@/lib/api/client";
import { changedValues } from "@/lib/form/diff";

type Values = Record<string, unknown>;
export type FormErrors = Record<string, string | undefined>;
export type Validators<T extends Values> = Partial<Record<keyof T, (value: unknown, values: T) => string | undefined>>;

const NON_FIELD = "non_field_errors";

/**
 * Estado del formulario base: valores, errores por campo y envío. En edición (`mode: "edit"`)
 * `onSubmit` recibe solo los campos cambiados (D-001-01); en alta, todos.
 */
export function useEntityForm<T extends Values>({
  initialValues,
  validators = {},
  mode = "create",
  onSubmit,
  successMessage = "Guardado correctamente.",
}: {
  initialValues: T;
  validators?: Validators<T>;
  mode?: "create" | "edit";
  onSubmit: (values: Partial<T>, all: T) => Promise<unknown>;
  successMessage?: string;
}) {
  const [values, setValues] = useState<T>(initialValues);
  const [baseline, setBaseline] = useState<T>(initialValues);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const inFlight = useRef(false);

  const setValue = <K extends keyof T>(key: K, value: T[K]) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key as string]: undefined }));
  };

  const validate = (): FormErrors => {
    const found: FormErrors = {};
    for (const key of Object.keys(validators) as Array<keyof T>) {
      const message = validators[key]?.(values[key], values);
      if (message) found[key as string] = message;
    }
    return found;
  };

  const handleSubmit = async (event?: React.FormEvent) => {
    event?.preventDefault();
    if (inFlight.current) return; // sin doble clic
    const found = validate();
    if (Object.values(found).some(Boolean)) {
      setErrors(found);
      return;
    }
    const payload = mode === "edit" ? changedValues(baseline, values) : values;
    if (mode === "edit" && Object.keys(payload).length === 0) {
      toast.info("No hay cambios para guardar.");
      return;
    }
    inFlight.current = true;
    setSubmitting(true);
    try {
      await onSubmit(payload, values);
      setBaseline(values);
      setErrors({});
      toast.success(successMessage);
    } catch (error) {
      const fields = error instanceof ApiRequestError ? error.fieldErrors : null;
      if (fields) {
        setErrors(Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, v.join(" ")])));
        toast.error("Revise los campos marcados.");
      } else {
        toast.error(error instanceof Error && error.message ? error.message : "No se pudo guardar.");
      }
    } finally {
      inFlight.current = false;
      setSubmitting(false);
    }
  };

  return { values, setValue, errors, setErrors, submitting, handleSubmit, nonFieldError: errors[NON_FIELD] };
}

/** `<form>` base: campos arriba, error general y botón Guardar con estado de envío. */
export function EntityForm({
  form,
  children,
  submitLabel = "Guardar",
  secondaryAction,
}: {
  form: Pick<ReturnType<typeof useEntityForm>, "handleSubmit" | "submitting" | "nonFieldError">;
  children: React.ReactNode;
  submitLabel?: string;
  secondaryAction?: React.ReactNode;
}) {
  return (
    <form noValidate onSubmit={form.handleSubmit} className="flex max-w-3xl flex-col gap-6">
      <div className="flex flex-col gap-4">{children}</div>
      {form.nonFieldError ? (
        <p role="alert" className="text-sm text-destructive">
          {form.nonFieldError}
        </p>
      ) : null}
      <div className="flex items-center gap-2">
        <Button type="submit" disabled={form.submitting} aria-busy={form.submitting}>
          {form.submitting ? <Loader2Icon className="animate-spin" /> : null}
          {form.submitting ? "Guardando…" : submitLabel}
        </Button>
        {secondaryAction}
      </div>
    </form>
  );
}
