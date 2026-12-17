/** Campo `read-only`: etiqueta + valor, nunca editable. */
export function ReadonlyField({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-medium">{label}</span>
      <span className="min-h-8 text-sm text-muted-foreground">{value === null || value === undefined || value === "" ? "—" : value}</span>
    </div>
  );
}
