import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { EtatVide, LignePret } from "@/components/dashboard/ligne-pret";
import { BoutonsGestion } from "@/components/prets/boutons-gestion";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/native-select";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentUser } from "@/lib/auth";
import { getTousLesPrets } from "@/lib/data/prets";
import { aujourdhui, pluriel } from "@/lib/format";
import { peutGererLesPrets } from "@/lib/permissions";
import {
  correspondAuFiltre,
  filtrePretSchema,
  FILTRES_PRETS,
  LIBELLE_FILTRE_PRET,
} from "@/lib/prets";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Gestion des prêts" };

const nomComplet = (p: { prenom: string | null; nom: string | null } | null) =>
  [p?.prenom, p?.nom].filter(Boolean).join(" ") || "Compte supprimé";

export default function GestionPretsPage({ searchParams }: PageProps<"/admin/prets">) {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-[1.7rem] font-semibold">Gestion des prêts</h1>
      <Suspense fallback={<GestionSkeleton />}>
        <GestionPrets searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function GestionPrets({ searchParams }: { searchParams: PageProps<"/admin/prets">["searchParams"] }) {
  const { statut } = filtrePretSchema.parse(await searchParams);
  const user = await getCurrentUser();

  // Un membre qui tape l'adresse voit « Accès réservé » (et la base ne lui montre de toute façon que ses prêts).
  if (!peutGererLesPrets(user.role)) {
    return (
      <section className="rounded-card bg-surface p-5">
        <h2 className="text-xl font-semibold">Accès réservé</h2>
        <p className="mt-2">Seul le responsable gère les prêts.</p>
        <Link href="/prets" className="mt-3 inline-block font-extrabold text-status-accepte hover:underline">
          Voir mes prêts
        </Link>
      </section>
    );
  }

  const supabase = await createClient();
  const prets = await getTousLesPrets(supabase);
  const jour = aujourdhui();
  const enAttente = prets.filter((p) => p.statut === "demande").length;
  const affiches = prets
    .filter((p) => correspondAuFiltre(statut, p.statut, p.date_retour_prevue, jour))
    // Les demandes à traiter et les retards d'abord, puis les plus récents.
    .toSorted((a, b) => rang(a, jour) - rang(b, jour));

  return (
    <>
      <p className="text-ink-muted">
        {enAttente === 0
          ? "Aucune demande en attente."
          : `${pluriel(enAttente, "demande")} en attente de réponse.`}
      </p>

      <form method="get" className="flex flex-wrap items-center gap-3">
        <label htmlFor="f-statut" className="sr-only">
          Statut
        </label>
        <NativeSelect id="f-statut" name="statut" defaultValue={statut ?? ""}>
          <option value="">Tous les statuts</option>
          {FILTRES_PRETS.map((f) => (
            <option key={f} value={f}>
              {LIBELLE_FILTRE_PRET[f]}
            </option>
          ))}
        </NativeSelect>
        <Button type="submit" variant="outline">
          Filtrer
        </Button>
        {statut && (
          <Link href="/admin/prets" className="text-sm font-extrabold text-status-accepte hover:underline">
            Effacer le filtre
          </Link>
        )}
      </form>

      {affiches.length === 0 ? (
        <EtatVide>{prets.length === 0 ? "Aucun prêt pour l'instant." : "Aucun prêt ne correspond à ce filtre."}</EtatVide>
      ) : (
        <ul className="flex flex-col gap-3">
          {affiches.map((p) => (
            <LignePret
              key={p.id}
              equipement={p.equipement}
              emprunteur={nomComplet(p.emprunteur)}
              statut={p.statut}
              dateSortie={p.date_sortie}
              dateRetourPrevue={p.date_retour_prevue}
              aujourdhui={jour}
              action={
                <BoutonsGestion
                  pretId={p.id}
                  statut={p.statut}
                  equipement={p.equipement?.nom ?? "équipement supprimé"}
                />
              }
            />
          ))}
        </ul>
      )}
    </>
  );
}

/** Ordre d'affichage : retards, puis demandes, puis le reste (le tri est stable, donc par date ensuite). */
function rang(p: { statut: string; date_retour_prevue: string }, jour: string) {
  if (p.statut === "sorti" && p.date_retour_prevue < jour) return 0;
  if (p.statut === "demande") return 1;
  return 2;
}

function GestionSkeleton() {
  return (
    <div className="flex flex-col gap-3" aria-hidden="true">
      <Skeleton className="h-11 w-64 rounded-full" />
      <Skeleton className="h-16 rounded-card" />
      <Skeleton className="h-16 rounded-card" />
    </div>
  );
}
