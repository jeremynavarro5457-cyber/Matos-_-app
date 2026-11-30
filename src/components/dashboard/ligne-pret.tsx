import Link from "next/link";
import { StatusPill } from "@/components/status-pill";
import { formaterJour } from "@/lib/format";
import { etiquettePret, lireStatut } from "@/lib/prets";

/** Une ligne de prêt : équipement, dates, statut. `emprunteur` n'est fourni que pour le responsable. */
export function LignePret({
  equipement,
  emprunteur,
  statut,
  dateSortie,
  dateRetourPrevue,
  aujourdhui,
  action,
}: {
  equipement: { id: string; nom: string } | null;
  emprunteur?: string;
  statut: string;
  dateSortie: string;
  dateRetourPrevue: string;
  aujourdhui: string;
  action?: React.ReactNode;
}) {
  const s = lireStatut(statut);
  const etiquette = s ? etiquettePret(s, dateSortie, dateRetourPrevue, aujourdhui) : null;
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-card bg-surface px-[18px] py-3.5 shadow-row">
      <div className="min-w-0">
        <p className="font-extrabold">
          {equipement ? (
            <Link href={`/equipements/${equipement.id}`} className="hover:underline">
              {equipement.nom}
            </Link>
          ) : (
            "Équipement supprimé"
          )}
        </p>
        <p className="text-sm text-ink-muted">
          {emprunteur ? `${emprunteur} · ` : ""}
          {formaterJour(dateSortie)} → {formaterJour(dateRetourPrevue)}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {etiquette && <StatusPill tone={etiquette.tone}>{etiquette.label}</StatusPill>}
        {action}
      </div>
    </li>
  );
}

export function EtatVide({ children }: { children: React.ReactNode }) {
  return <div className="rounded-card bg-surface p-6 text-center text-ink-muted">{children}</div>;
}
