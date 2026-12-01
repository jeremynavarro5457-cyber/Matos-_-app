import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getNombreDisponibles } from "@/lib/data/equipements";
import { getMesPretsEnCours } from "@/lib/data/prets";
import { formaterJourLong, pluriel } from "@/lib/format";
import { getPretsEnRetard } from "@/lib/rpc";
import { EtatVide, LignePret } from "./ligne-pret";
import { ListeDefilante } from "./liste-defilante";
import { Tuile } from "./tuile";

/** Tableau de bord d'un membre : ses prêts en cours et le prochain retour à faire. */
export async function DashboardMembre({ userId, aujourdhui }: { userId: string; aujourdhui: string }) {
  const supabase = await createClient();
  const [prets, retards, disponibles] = await Promise.all([
    getMesPretsEnCours(supabase, userId),
    getPretsEnRetard(supabase), // la base ne renvoie que MES retards
    getNombreDisponibles(supabase),
  ]);

  const enCours = prets.filter((p) => p.statut === "accepte" || p.statut === "sorti").length;
  const prochainRetour = prets.find((p) => p.statut === "sorti");

  return (
    <>
      <section aria-label="Raccourcis" className="grid gap-4 md:grid-cols-3">
        <Tuile
          couleur="bleue"
          nombre={disponibles}
          titre={disponibles > 1 ? "Équipements disponibles" : "Équipement disponible"}
          texte="Parcourir le catalogue pour en emprunter un."
          href="/equipements?dispo=1"
        />
        <Tuile
          couleur="violette"
          nombre={enCours}
          titre={enCours > 1 ? "Prêts en cours" : "Prêt en cours"}
          texte="Du matériel accepté ou que vous avez emprunté."
          href="/prets"
        />
        {retards.length > 0 && (
          <Tuile
            couleur="corail"
            nombre={retards.length}
            titre={retards.length > 1 ? "Prêts en retard" : "Prêt en retard"}
            texte="À rapporter dès que possible."
            href="/prets"
          />
        )}
      </section>

      <section aria-labelledby="t-retour" className="flex flex-col gap-3">
        <h2 id="t-retour" className="text-xl font-semibold">
          Mon prochain retour
        </h2>
        {prochainRetour ? (
          <p className="rounded-card bg-surface px-[18px] py-4">
            À rapporter : <strong>{prochainRetour.equipement?.nom ?? "un équipement"}</strong>, avant le{" "}
            <time dateTime={prochainRetour.date_retour_prevue}>
              {formaterJourLong(prochainRetour.date_retour_prevue)}
            </time>
            .
          </p>
        ) : (
          <EtatVide>Rien à rapporter pour le moment.</EtatVide>
        )}
      </section>

      <section aria-labelledby="t-prets" className="flex flex-col gap-3">
        <h2 id="t-prets" className="text-xl font-semibold">
          Mes prêts en cours
        </h2>
        {prets.length === 0 ? (
          <EtatVide>
            Vous n&apos;avez aucun prêt en cours.{" "}
            <Link href="/equipements" className="font-extrabold text-status-accepte underline underline-offset-4">
              Parcourir le catalogue
            </Link>
          </EtatVide>
        ) : (
          <>
            <p className="text-sm text-ink-muted">{pluriel(prets.length, "prêt")} (demandes comprises)</p>
            <ListeDefilante nom="Mes prêts en cours" total={prets.length}>
              {prets.map((p) => (
                <LignePret
                  key={p.id}
                  equipement={p.equipement}
                  statut={p.statut}
                  dateSortie={p.date_sortie}
                  dateRetourPrevue={p.date_retour_prevue}
                  aujourdhui={aujourdhui}
                />
              ))}
            </ListeDefilante>
          </>
        )}
      </section>
    </>
  );
}
