import { Breadcrumbs, type Crumb } from "./breadcrumbs";

/**
 * Cabecera de página: migas arriba, título (h1) y como máximo una acción principal a la derecha.
 * El `<title>` del documento se fija con `metadata.title` de la página ("<título> · Chilasi").
 */
export function PageHeader({
  breadcrumbs,
  title,
  action,
}: {
  breadcrumbs: Crumb[];
  title: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Breadcrumbs items={breadcrumbs} />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
    </div>
  );
}
