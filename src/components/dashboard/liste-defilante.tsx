import { ChevronsDown } from "lucide-react";

/** Nombre de lignes visibles sans défiler. */
export const LIGNES_VISIBLES = 5;

/**
 * Liste qui montre les 5 premières lignes et défile pour voir les suivantes,
 * pour éviter de faire défiler toute la page. Une petite icône indique qu'il y en a d'autres.
 * La zone est atteignable au clavier (Tab, puis flèches).
 */
export function ListeDefilante({
  nom,
  total,
  children,
}: {
  nom: string;
  total: number;
  children: React.ReactNode;
}) {
  const reste = total - LIGNES_VISIBLES;
  if (reste <= 0) return <ul className="flex flex-col gap-3">{children}</ul>;
  return (
    <div className="flex flex-col gap-2">
      <ul
        tabIndex={0}
        aria-label={`${nom} : ${total} lignes, la liste défile`}
        className="flex max-h-[26rem] flex-col gap-3 overflow-y-auto overscroll-contain rounded-card pr-1 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        {children}
      </ul>
      <p className="flex items-center justify-center gap-2 text-sm font-bold text-ink-muted">
        <ChevronsDown aria-hidden="true" className="size-4" />
        {reste === 1 ? "1 autre ligne" : `${reste} autres lignes`} : faites défiler la liste
      </p>
    </div>
  );
}
