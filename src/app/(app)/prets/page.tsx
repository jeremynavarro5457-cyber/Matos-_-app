import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { EtatVide, LignePret } from "@/components/dashboard/ligne-pret";
import { BoutonAnnuler } from "@/components/prets/bouton-annuler";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/native-select";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentUser } from "@/lib/auth";
import { getMesPrets } from "@/lib/data/prets";
import { aujourdhui } from "@/lib/format";
import { peutDemanderUnPret } from "@/lib/permissions";
import {
  correspondAuFiltre,
  filtrePretSchema,
  FILTRES_PRETS,
  LIBELLE_FILTRE_PRET,
} from "@/lib/prets";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Mes prêts" };

export default function MesPretsPage({ searchParams }: PageProps<"/prets">) {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-[1.7rem] font-semibold">Mes prêts</h1>
      <Suspense fallback={<PretsSkeleton />}>
        <MesPrets searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function MesPrets({ searchParams }: { searchParams: PageProps<"/prets">["searchParams"] }) {
  const { statut } = filtrePretSchema.parse(await searchParams);
  const user = await getCurrentUser();

  // Le responsable gère les prêts, il n'a pas de « mes prêts ».
  if (!peutDemanderUnPret(user.role)) {
    return (
      <section className="rounded-card bg-surface p-5">
        <h2 className="text-xl font-semibold">Accès réservé</h2>
        <p className="mt-2">Le responsable n&apos;emprunte pas de matériel : il gère les prêts.</p>
      </section>
    );
  }

  const supabase = await createClient();
  const prets = await getMesPrets(supabase, user.id);
  const jour = aujourdhui();
  const affiches = prets.filter((p) => correspondAuFiltre(statut, p.statut, p.date_retour_prevue, jour));

  return (
    <>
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
          <Link href="/prets" className="text-sm font-extrabold text-status-accepte hover:underline">
            Effacer le filtre
          </Link>
        )}
      </form>

      {affiches.length === 0 ? (
        <EtatVide>
          {prets.length === 0 ? (
            <>
              Vous n&apos;avez encore fait aucune demande.{" "}
              <Link href="/equipements" className="font-extrabold text-status-accepte hover:underline">
                Parcourir le catalogue
              </Link>
            </>
          ) : (
            "Aucun prêt ne correspond à ce filtre."
          )}
        </EtatVide>
      ) : (
        <ul className="flex flex-col gap-3">
          {affiches.map((p) => (
            <LignePret
              key={p.id}
              equipement={p.equipement}
              statut={p.statut}
              dateSortie={p.date_sortie}
              dateRetourPrevue={p.date_retour_prevue}
              aujourdhui={jour}
              action={
                p.statut === "demande" ? (
                  <BoutonAnnuler pretId={p.id} equipement={p.equipement?.nom ?? "cet équipement"} />
                ) : undefined
              }
            />
          ))}
        </ul>
      )}
    </>
  );
}

function PretsSkeleton() {
  return (
    <div className="flex flex-col gap-3" aria-hidden="true">
      <Skeleton className="h-11 w-64 rounded-full" />
      <Skeleton className="h-16 rounded-card" />
      <Skeleton className="h-16 rounded-card" />
    </div>
  );
}
