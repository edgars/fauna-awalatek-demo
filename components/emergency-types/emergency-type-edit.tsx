"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/app-shell/page-header";
import { EmptyState } from "@/components/states/empty-state";
import { ErrorState } from "@/components/states/error-state";
import { ForbiddenState } from "@/components/states/forbidden-state";
import { LoadingState } from "@/components/states/loading-state";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { apiFetch, ApiRequestError } from "@/lib/api/client";
import type { EmergencyTypeDto } from "@/lib/emergency-types";
import { API, EmergencyTypeForm, LIST_HREF } from "./emergency-type-form";

type State =
  | { status: "loading" }
  | { status: "error" }
  | { status: "forbidden" }
  | { status: "not-found" }
  | { status: "ready"; record: EmergencyTypeDto; version: number };

const BASE_CRUMBS = [{ label: "Administración" }, { label: "Tipos de Emergencia", href: LIST_HREF }];

function DeleteButton({ record }: { record: EmergencyTypeDto }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const remove = async () => {
    if (deleting) return;
    setDeleting(true);
    try {
      await apiFetch(`${API}/${record.id}`, { method: "DELETE" });
      toast.success("Tipo de Emergencia eliminado.");
      router.push(LIST_HREF);
    } catch {
      toast.error("No se pudo eliminar.");
      setDeleting(false);
    }
  };
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button type="button" variant="destructive" />}>Eliminar</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Eliminar el tipo de emergencia «{record.name}»?</AlertDialogTitle>
          <AlertDialogDescription>Esta acción no se puede deshacer.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={remove} disabled={deleting} aria-busy={deleting}>
            Eliminar
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function EmergencyTypeEdit() {
  const params = useParams<{ id: string }>();
  const id = params?.id ?? "";
  const [state, setState] = useState<State>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    apiFetch<EmergencyTypeDto>(`${API}/${encodeURIComponent(id)}`, { signal: controller.signal })
      .then((record) => {
        if (!controller.signal.aborted) setState({ status: "ready", record, version: 0 });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        if (error instanceof ApiRequestError && error.status === 404) setState({ status: "not-found" });
        else if (error instanceof ApiRequestError && (error.status === 401 || error.status === 403)) {
          setState({ status: "forbidden" });
        } else setState({ status: "error" });
      });
    return () => controller.abort();
  }, [id, attempt]);

  const title = state.status === "ready" ? state.record.name : "Tipo de Emergencia";
  let body: React.ReactNode;
  if (state.status === "loading") body = <LoadingState />;
  else if (state.status === "forbidden") body = <ForbiddenState />;
  else if (state.status === "error") {
    body = (
      <ErrorState
        onRetry={() => {
          setState({ status: "loading" });
          setAttempt((n) => n + 1);
        }}
      />
    );
  } else if (state.status === "not-found") {
    body = (
      <EmptyState
        message="No encontrado."
        action={<Button variant="outline" render={<Link href={LIST_HREF} />}>Volver a la lista</Button>}
      />
    );
  } else {
    body = (
      <EmergencyTypeForm
        // Tras guardar, el formulario se rehace con la versión guardada (imágenes nuevas visibles).
        key={state.version}
        record={state.record}
        onSaved={(record) => setState({ status: "ready", record, version: state.version + 1 })}
        secondaryAction={<DeleteButton record={state.record} />}
      />
    );
  }

  return (
    <>
      <PageHeader breadcrumbs={[...BASE_CRUMBS, { label: title }]} title={title} />
      {body}
    </>
  );
}
