"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2Icon } from "lucide-react";
import { EntityForm, Field, useEntityForm } from "@/components/form";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api/client";
import {
  CONFIGURATION_MAX_LENGTH,
  validateConfigurationText,
  type Configuration,
} from "@/lib/main-configurations/schema";

const LIST_PATH = "/main_configurations";
const API = "/api/main_configurations";

type Values = { key: string; value: string };

/**
 * Formulario de Configuración: alta (`POST`, todos los campos) o edición (`PATCH` con solo los
 * campos cambiados, D-001-01) con "Eliminar" confirmado.
 */
export function ConfigurationForm({ configuration }: { configuration?: Configuration }) {
  const router = useRouter();
  const editing = configuration !== undefined;
  const form = useEntityForm<Values>({
    mode: editing ? "edit" : "create",
    initialValues: { key: configuration?.key ?? "", value: configuration?.value ?? "" },
    validators: { key: validateConfigurationText, value: validateConfigurationText },
    onSubmit: async (payload) => {
      if (editing) {
        await apiFetch(`${API}/${configuration.id}`, { method: "PATCH", json: payload });
      } else {
        await apiFetch(API, { method: "POST", json: payload });
      }
      router.push(LIST_PATH);
      router.refresh();
    },
  });

  return (
    <EntityForm
      form={form}
      secondaryAction={
        <>
          <Button type="button" variant="outline" onClick={() => router.push(LIST_PATH)}>
            Cancelar
          </Button>
          {editing ? <DeleteConfiguration configuration={configuration} /> : null}
        </>
      }
    >
      <Field id="key" label="Clave" required error={form.errors.key} className="max-w-md">
        {(control) => (
          <Input
            {...control}
            name="key"
            maxLength={CONFIGURATION_MAX_LENGTH}
            autoComplete="off"
            value={form.values.key}
            onChange={(event) => form.setValue("key", event.target.value)}
          />
        )}
      </Field>
      <Field id="value" label="Valor" required error={form.errors.value} className="max-w-md">
        {(control) => (
          <Input
            {...control}
            name="value"
            maxLength={CONFIGURATION_MAX_LENGTH}
            autoComplete="off"
            value={form.values.value}
            onChange={(event) => form.setValue("value", event.target.value)}
          />
        )}
      </Field>
    </EntityForm>
  );
}

function DeleteConfiguration({ configuration }: { configuration: Configuration }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const confirm = async () => {
    if (deleting) return;
    setDeleting(true);
    try {
      await apiFetch(`${API}/${configuration.id}`, { method: "DELETE" });
      toast.success("Configuración eliminada.");
      setOpen(false);
      router.push(LIST_PATH);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error && error.message ? error.message : "No se pudo eliminar.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <Button type="button" variant="destructive" className="ml-auto" onClick={() => setOpen(true)}>
        Eliminar
      </Button>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Eliminar la configuración «{configuration.key}»?</AlertDialogTitle>
          <AlertDialogDescription>Esta acción no se puede deshacer.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleting}>Cancelar</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={confirm} disabled={deleting} aria-busy={deleting}>
            {deleting ? <Loader2Icon className="animate-spin" /> : null}
            Eliminar
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
