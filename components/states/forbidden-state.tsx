// RK-44f00407de5a: texto del legado para quien no tiene acceso a la sección (la 035 lo usa).
export const FORBIDDEN_MESSAGE = "No tienes acceso a esta sección.";

export function ForbiddenState({ message = FORBIDDEN_MESSAGE }: { message?: string }) {
  return (
    <div
      role="alert"
      data-testid="forbidden-state"
      className="flex flex-col items-center justify-center gap-3 rounded-lg border p-8 text-center"
    >
      <p className="font-medium">{message}</p>
    </div>
  );
}
