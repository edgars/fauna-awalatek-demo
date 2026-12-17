import { Button } from "@/components/ui/button";

export function ErrorState({
  message = "No se pudieron cargar los datos.",
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      data-testid="error-state"
      className="flex flex-col items-center justify-center gap-3 rounded-lg border border-destructive/40 p-8 text-center"
    >
      <p className="text-destructive">{message}</p>
      {onRetry ? (
        <Button type="button" variant="outline" onClick={onRetry}>
          Reintentar
        </Button>
      ) : null}
    </div>
  );
}
