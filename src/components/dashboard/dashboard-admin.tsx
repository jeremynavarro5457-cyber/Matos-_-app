import Link from "next/link";
import { StatusPill } from "@/components/status-pill";
import { createClient } from "@/lib/supabase/server";
import { getDemandesEnAttente } from "@/lib/data/prets";
import { pluriel } from "@/lib/format";
import { getPretsEnRetard, getStats } from "@/lib/rpc";
import { EtatVide, LignePret } from "./ligne-pret";
import { ListeDefilante } from "./liste-defilante";
import { Tuile } from "./tuile";

const nomComplet = (p: { prenom: string | null; nom: string | null } | null) =>
  [p?.prenom, p?.nom].filter(Boolean).join(" ") || "Compte supprimé";

/** Tableau de bord du responsable : chiffres clés, demandes à valider, retards. */
export async function DashboardAdmin({ aujourdhui }: { aujourdhui: string }) {
  const supabase = await createClient();
  const [stats, retards, demandes] = await Promise.all([
    getStats(supabase),
    getPretsEnRetard(supabase),
    getDemandesEnAttente(supabase),
  ]);

  return (
    <>
      <section aria-label="Chiffres clés" className="grid gap-4 md:grid-cols-3">
        <Tuile
          couleur="bleue"
          nombre={stats.disponibles}
          titre={stats.disponibles > 1 ? "Équipements disponibles" : "Équipement disponible"}
          texte="Prêts à être empruntés dès aujourd'hui."
          href="/equipements?dispo=1"
        />
        <Tuile
          couleur="violette"
          nombre={stats.demandes_en_attente}
          titre={stats.demandes_en_attente > 1 ? "Demandes à valider" : "Demande à valider"}
          texte="Des membres attendent votre réponse."
          href="/admin/prets?statut=demande"
        />
        <Tuile
          couleur="corail"
          nombre={stats.en_retard}
          titre={stats.en_retard > 1 ? "Prêts en retard" : "Prêt en retard"}
          texte="À relancer rapidement."
          href="/admin/prets?statut=retard"
        />
      </section>

      <dl className="grid grid-cols-3 gap-3 text-center">
        {[
          ["Équipements", stats.total],
          ["Prêtés", stats.pretes],
          ["En réparation", stats.en_reparation],
        ].map(([libelle, valeur]) => (
          <div key={libelle} className="rounded-card bg-surface px-3 py-4">
            <dd className="font-heading text-3xl font-semibold">{valeur}</dd>
            <dt className="text-sm font-bold text-ink-muted">{libelle}</dt>
          </div>
        ))}
      </dl>

      <section aria-labelledby="t-demandes" className="flex flex-col gap-3">
        <h2 id="t-demandes" className="text-xl font-semibold">
          Demandes à valider
        </h2>
        {demandes.length === 0 ? (
          <EtatVide>Aucune demande en attente. Tout est à jour.</EtatVide>
        ) : (
          <ListeDefilante nom="Demandes à valider" total={demandes.length}>
            {demandes.map((d) => (
              <LignePret
                key={d.id}
                equipement={d.equipement}
                emprunteur={nomComplet(d.emprunteur)}
                statut="demande"
                dateSortie={d.date_sortie}
                dateRetourPrevue={d.date_retour_prevue}
                aujourdhui={aujourdhui}
              />
            ))}
          </ListeDefilante>
        )}
      </section>

      <section aria-labelledby="t-retards" className="flex flex-col gap-3">
        <h2 id="t-retards" className="text-xl font-semibold">
          Prêts en retard
        </h2>
        {retards.length === 0 ? (
          <EtatVide>Aucun prêt en retard.</EtatVide>
        ) : (
          <ListeDefilante nom="Prêts en retard" total={retards.length}>
            {retards.map((r) => (
              <li
                key={r.pret_id}
                className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-card bg-surface px-[18px] py-3.5 shadow-[inset_0_0_0_2px_var(--status-retard)]"
              >
                <div className="min-w-0">
                  <p className="font-extrabold">
                    <Link href={`/equipements/${r.equipement_id}`} className="hover:underline">
                      {r.equipement_nom}
                    </Link>
                  </p>
                  <p className="text-sm text-ink-muted">
                    {nomComplet({ prenom: r.emprunteur_prenom, nom: r.emprunteur_nom })}
                  </p>
                </div>
                <StatusPill tone="retard">En retard · {pluriel(r.jours_retard, "jour")}</StatusPill>
              </li>
            ))}
          </ListeDefilante>
        )}
      </section>
    </>
  );
}
