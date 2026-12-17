"use client";

import { useActionState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { login, type LoginState } from "./actions";

const initialState: LoginState = { error: null };

export function LoginForm() {
  const [state, action, pending] = useActionState(login, initialState);
  return (
    <form action={action} className="flex flex-col gap-4" aria-describedby={state.error ? "login-error" : undefined}>
      {state.error ? (
        <Alert variant="destructive" id="login-error">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="username">
            Nombre de usuario <span aria-hidden="true" className="text-muted-foreground">*</span>
          </FieldLabel>
          <Input id="username" name="username" type="text" autoComplete="username" required autoFocus />
        </Field>
        <Field>
          <FieldLabel htmlFor="password">
            Contraseña <span aria-hidden="true" className="text-muted-foreground">*</span>
          </FieldLabel>
          <Input id="password" name="password" type="password" autoComplete="current-password" required />
        </Field>
      </FieldGroup>
      <Button type="submit" disabled={pending} aria-busy={pending}>
        {pending ? "Iniciando sesión…" : "Iniciar Sesión"}
      </Button>
    </form>
  );
}
