"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { EntityForm, useEntityForm } from "@/components/form/entity-form";
import { Field } from "@/components/form/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiFetch } from "@/lib/api/client";
import {
  AREA_FIELDS,
  DEFAULT_MARKER_COLOR,
  FIELD_LABELS,
  MARKER_COLORS,
  NAME_MAX,
  parseArea,
  validateArea,
  validateMarkerColor,
  validateName,
  type EmergencyTypeDto,
} from "@/lib/emergency-types";
import { ImageField, validateImageFile } from "./image-field";

export const API = "/api/main_emergencytypes";
export const LIST_HREF = "/main_emergencytypes";

type FormValues = {
  name: string;
  icon: File | null;
  market: File | null;
  markerColor: string;
  area1: string;
  area2: string;
  area3: string;
};

function initialValues(record?: EmergencyTypeDto): FormValues {
  return {
    name: record?.name ?? "",
    icon: null,
    market: null,
    markerColor: record?.markerColor ?? DEFAULT_MARKER_COLOR,
    area1: String(record?.area1 ?? 0),
    area2: String(record?.area2 ?? 0),
    area3: String(record?.area3 ?? 0),
  };
}

/**
 * Cuerpo de la petición: `multipart/form-data` si hay archivo; si no, JSON con las áreas como
 * números. En edición solo llegan los campos cambiados (D-001-01).
 */
export function buildRequest(values: Partial<FormValues>): RequestInit & { json?: unknown } {
  const hasFile = values.icon instanceof File || values.market instanceof File;
  if (hasFile) {
    const form = new FormData();
    for (const [key, value] of Object.entries(values)) {
      if (value === null || value === undefined) continue;
      form.append(key, value instanceof File ? value : String(value));
    }
    return { body: form };
  }
  const json: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(values)) {
    if (key === "icon" || key === "market") continue;
    if ((AREA_FIELDS as readonly string[]).includes(key)) {
      const parsed = parseArea(value);
      json[key] = "value" in parsed ? parsed.value : value;
    } else {
      json[key] = key === "name" && typeof value === "string" ? value.trim() : value;
    }
  }
  return { json };
}

export function EmergencyTypeForm({
  record,
  onSaved,
  secondaryAction,
}: {
  record?: EmergencyTypeDto;
  onSaved?: (record: EmergencyTypeDto) => void;
  secondaryAction?: React.ReactNode;
}) {
  const router = useRouter();
  const editing = Boolean(record);
  const form = useEntityForm<FormValues>({
    mode: editing ? "edit" : "create",
    initialValues: initialValues(record),
    successMessage: editing ? "Cambios guardados." : "Tipo de Emergencia creado.",
    validators: {
      name: validateName,
      icon: (value) => validateImageFile(value, !editing),
      market: (value) => validateImageFile(value, !editing),
      markerColor: validateMarkerColor,
      area1: validateArea,
      area2: validateArea,
      area3: validateArea,
    },
    onSubmit: async (values) => {
      const init = buildRequest(values);
      if (record) {
        const saved = await apiFetch<EmergencyTypeDto>(`${API}/${record.id}`, { method: "PATCH", ...init });
        onSaved?.(saved);
      } else {
        await apiFetch<EmergencyTypeDto>(API, { method: "POST", ...init });
        router.push(LIST_HREF);
      }
    },
  });
  const name = record?.name ?? "";

  return (
    <EntityForm
      form={form}
      secondaryAction={
        <>
          <Button variant="outline" render={<Link href={LIST_HREF} />}>
            Volver
          </Button>
          {secondaryAction}
        </>
      }
    >
      <Field id="name" label={FIELD_LABELS.name} required error={form.errors.name}>
        {(control) => (
          <Input
            {...control}
            name="name"
            maxLength={NAME_MAX}
            className="w-full sm:w-96"
            value={form.values.name}
            onChange={(event) => form.setValue("name", event.target.value)}
          />
        )}
      </Field>
      <ImageField
        id="icon"
        label={FIELD_LABELS.icon}
        required
        currentUrl={record?.iconUrl}
        currentAlt={`${FIELD_LABELS.icon} de ${name}`}
        error={form.errors.icon}
        onChange={(file) => form.setValue("icon", file)}
      />
      <ImageField
        id="market"
        label={FIELD_LABELS.market}
        required
        currentUrl={record?.marketUrl}
        currentAlt={`${FIELD_LABELS.market} de ${name}`}
        error={form.errors.market}
        onChange={(file) => form.setValue("market", file)}
      />
      <Field id="markerColor" label={FIELD_LABELS.markerColor} required error={form.errors.markerColor}>
        {(control) => (
          <Select
            items={MARKER_COLORS.map((c) => ({ value: c.value, label: c.label }))}
            value={form.values.markerColor}
            onValueChange={(value) => form.setValue("markerColor", String(value ?? ""))}
          >
            <SelectTrigger {...control} className="w-full sm:w-56">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {MARKER_COLORS.map((color) => (
                <SelectItem key={color.value} value={color.value}>
                  {color.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </Field>
      {AREA_FIELDS.map((field) => (
        <Field key={field} id={field} label={FIELD_LABELS[field]} required error={form.errors[field]}>
          {(control) => (
            <Input
              {...control}
              name={field}
              inputMode="numeric"
              className="w-full text-right tabular-nums sm:w-40"
              value={form.values[field]}
              onChange={(event) => form.setValue(field, event.target.value)}
            />
          )}
        </Field>
      ))}
    </EntityForm>
  );
}
