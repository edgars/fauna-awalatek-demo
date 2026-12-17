"use client";

import { Field } from "@/components/form/field";
import { Input } from "@/components/ui/input";
import { ACCEPTED_IMAGE_TYPES, INVALID_IMAGE_MESSAGE, MAX_UPLOAD_BYTES, TOO_LARGE_MESSAGE } from "@/lib/media-url";
import { REQUIRED_MESSAGE } from "@/lib/emergency-types";

/** Comprobación previa del archivo en el navegador (el servidor revisa el contenido real). */
export function validateImageFile(value: unknown, required: boolean): string | undefined {
  if (!(value instanceof File)) return required ? REQUIRED_MESSAGE : undefined;
  if (!(ACCEPTED_IMAGE_TYPES as readonly string[]).includes(value.type)) return INVALID_IMAGE_MESSAGE;
  if (value.size > MAX_UPLOAD_BYTES) return TOO_LARGE_MESSAGE;
  return undefined;
}

/**
 * Campo `file (imagen)`: `Input type="file"` con vista previa de 48 px de la imagen actual. En
 * edición permite reemplazarla, nunca vaciarla.
 */
export function ImageField({
  id,
  label,
  required,
  currentUrl,
  currentAlt,
  error,
  onChange,
}: {
  id: string;
  label: string;
  required?: boolean;
  currentUrl?: string | null;
  currentAlt: string;
  error?: string;
  onChange: (file: File | null) => void;
}) {
  return (
    <Field id={id} label={label} required={required} error={error}>
      {(control) => (
        <div className="flex flex-wrap items-center gap-3">
          {currentUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- archivo subido servido por /media
            <img
              src={currentUrl}
              alt={currentAlt}
              width={48}
              height={48}
              className="size-12 rounded border object-contain"
              data-testid={`${id}-current`}
            />
          ) : null}
          <Input
            {...control}
            name={id}
            type="file"
            accept={ACCEPTED_IMAGE_TYPES.join(",")}
            className="w-full sm:w-80"
            onChange={(event) => onChange(event.currentTarget.files?.[0] ?? null)}
          />
        </div>
      )}
    </Field>
  );
}
