import Link from "next/link";
import { Button } from "@/components/ui/button";
import { LIBELLE_ETAT, type Disponibilite, type Etat } from "@/lib/equipements";
import { peutDemanderUnPret, type Role } from "@/lib/permissions";
import { PastilleDisponibilite } from "./pastille-disponibilite";
import { Vignette } from "./vignette";

export type EquipementAffiche = {
  id: string;
  nom: string;
  photoUrl: string | null;
  etat: Etat;
  categorie: { nom: string; couleur: string } | null;
  dispo: Disponibilite;
};

/** Une ligne du catalogue (design system : « Ligne d'équipement »). */
export function LigneEquipement({ e, role }: { e: EquipementAffiche; role: Role }) {
  const peutDemander = peutDemanderUnPret(role) && e.dispo.type !== "reparation";

  return (
    <article className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-3 rounded-card bg-surface px-[18px] py-3.5 shadow-row md:grid-cols-[auto_minmax(0,1.3fr)_minmax(0,1fr)_auto]">
      <Vignette nom={e.nom} couleur={e.categorie?.couleur} photoUrl={e.photoUrl} />
      <div className="min-w-0">
        <h2 className="font-sans text-base font-extrabold">
          <Link href={`/equipements/${e.id}`} className="hover:underline">
            {e.nom}
          </Link>
        </h2>
        <p className="text-sm text-ink-muted">
          {e.categorie?.nom ?? "Sans catégorie"} · {LIBELLE_ETAT[e.etat].toLowerCase()}
        </p>
      </div>
      <div className="col-start-2 md:col-start-auto">
        <PastilleDisponibilite dispo={e.dispo} />
      </div>
      <div className="col-start-2 flex flex-wrap gap-2 md:col-start-auto">
        <Link
          href={`/equipements/${e.id}`}
          className="inline-flex h-8 items-center rounded-full border-2 border-blue px-4 text-[0.85rem] font-extrabold hover:bg-blue-d"
        >
          Voir
        </Link>
        {peutDemander ? (
          <Link
            href={`/equipements/${e.id}/demande`}
            className="inline-flex h-8 items-center rounded-full border-2 border-primary bg-primary px-4 text-[0.85rem] font-extrabold text-primary-foreground"
          >
            Demander
          </Link>
        ) : (
          role === "user" && (
            <Button size="sm" variant="outline" disabled>
              Indisponible
            </Button>
          )
        )}
      </div>
    </article>
  );
}
