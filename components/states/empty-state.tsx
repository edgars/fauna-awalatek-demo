export function EmptyState({
  message = "No hay registros.",
  action,
}: {
  message?: string;
  action?: React.ReactNode;
}) {
  return (
    <div
      data-testid="empty-state"
      className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed p-8 text-center"
    >
      <p className="text-muted-foreground">{message}</p>
      {action}
    </div>
  );
}
