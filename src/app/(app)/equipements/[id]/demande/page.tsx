import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { z } from "zod";
import { Vignette } from "@/components/catalogue/vignette";
import { DemandeForm } from "@/components/prets/demande-form";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentUser } from "@/lib/auth";
import { getEquipement } from "@/lib/data/equipements";
import { lireEtat } from "@/lib/equipements";
import { aujourdhui, formaterJour } from "@/lib/format";
import { peutDemanderUnPret } from "@/lib/permissions";
import { getPeriodesOccupees } from "@/lib/rpc";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Demande de prêt" };

export default function DemandePage({ params }: PageProps<"/equipements/[id]/demande">) {
  return (
    <Suspense fallback={<Skeleton className="h-96 rounded-card" aria-hidden="true" />}>
      <Demande params={params} />
    </Suspense>
  );
}

async function Demande({ params }: { params: PageProps<"/equipements/[id]/demande">["params"] }) {
  const id = z.guid().safeParse((await params).id);
  if (!id.success) notFound();

  const user = await getCurrentUser();
  const retour = (
    <Link
      href={`/equipements/${id.data}`}
      className="inline-flex w-max items-center gap-2 text-sm font-extrabold text-status-accepte hover:underline"
    >
      <ArrowLeft aria-hidden="true" className="size-4" />
      Retour à la fiche
    </Link>
  );

  // Le responsable gère les prêts, il n'en demande pas (la base refuse aussi l'écriture).
  if (!peutDemanderUnPret(user.role)) {
    return (
      <div className="flex flex-col gap-4">
        {retour}
        <section className="rounded-card bg-surface p-5">
          <h1 className="text-[1.7rem] font-semibold">Accès réservé</h1>
          <p className="mt-2">Le responsable gère les prêts : seuls les membres en demandent.</p>
        </section>
      </div>
    );
  }

  const supabase = await createClient();
  const equipement = await getEquipement(supabase, id.data);
  if (!equipement) notFound();

  const enReparation = lireEtat(equipement.etat) === "en_reparation";
  const periodes = enReparation ? [] : await getPeriodesOccupees(supabase, equipement.id);

  return (
    <div className="flex flex-col gap-4">
      {retour}
      <header>
        <h1 className="text-[1.7rem] font-semibold">Demander un prêt</h1>
        <p className="text-ink-muted">Le responsable validera votre demande.</p>
      </header>

      <section aria-labelledby="titre-equipement" className="flex items-center gap-4 rounded-card bg-surface p-5">
        <Vignette
          nom={equipement.nom}
          couleur={equipement.categories?.couleur}
          photoUrl={equipement.photo_url}
          className="size-20 shrink-0 rounded-3xl text-2xl"
        />
        <div>
          <h2 id="titre-equipement" className="text-xl font-semibold">
            {equipement.nom}
          </h2>
          <p className="text-ink-muted">{equipement.categories?.nom ?? "Sans catégorie"}</p>
        </div>
      </section>

      {enReparation ? (
        <section className="rounded-card bg-surface p-5">
          <p className="font-bold">En réparation : cet équipement ne peut pas être demandé pour le moment.</p>
        </section>
      ) : (
        <>
          {periodes.length > 0 && (
            <section aria-labelledby="titre-periodes" className="rounded-card bg-surface p-5">
              <h2 id="titre-periodes" className="mb-2 text-lg font-semibold">
                Déjà prêté sur ces périodes
              </h2>
              <ul className="list-disc pl-5">
                {periodes.map((p) => (
                  <li key={`${p.date_sortie}-${p.date_retour_prevue}`}>
                    du {formaterJour(p.date_sortie)} au {formaterJour(p.date_retour_prevue)}
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-sm text-ink-muted">Choisissez des dates en dehors de ces périodes.</p>
            </section>
          )}
          <section aria-labelledby="titre-form" className="rounded-card bg-surface p-5">
            <h2 id="titre-form" className="mb-4 text-lg font-semibold">
              Vos dates
            </h2>
            <DemandeForm equipementId={equipement.id} aujourdhui={aujourdhui()} />
          </section>
        </>
      )}
    </div>
  );
}
