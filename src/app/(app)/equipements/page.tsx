import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { FiltresCatalogue } from "@/components/catalogue/filtres-catalogue";
import { LigneEquipement } from "@/components/catalogue/ligne-equipement";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentUser } from "@/lib/auth";
import { getCategories, getEquipements } from "@/lib/data/equipements";
import { calculerDisponibilite, filtresSchema, lireEtat } from "@/lib/equipements";
import { aujourdhui } from "@/lib/format";
import { peutGererLeMateriel } from "@/lib/permissions";
import { getDisponibilites } from "@/lib/rpc";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Catalogue" };

export default function CataloguePage({ searchParams }: PageProps<"/equipements">) {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-[1.7rem] font-semibold">Catalogue</h1>
      {/* Les filtres et la session se lisent à la requête : tout passe derrière un Suspense. */}
      <Suspense fallback={<CatalogueSkeleton />}>
        <Catalogue searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Catalogue({ searchParams }: { searchParams: PageProps<"/equipements">["searchParams"] }) {
  const filtres = filtresSchema.parse(await searchParams);
  const user = await getCurrentUser();
  const supabase = await createClient();

  const [equipements, categories, disponibilites] = await Promise.all([
    getEquipements(supabase, filtres),
    getCategories(supabase),
    getDisponibilites(supabase),
  ]);

  const jour = aujourdhui();
  const lignes = equipements
    .map((e) => {
      const etat = lireEtat(e.etat);
      return {
        id: e.id,
        nom: e.nom,
        photoUrl: e.photo_url,
        etat,
        categorie: e.categories ? { nom: e.categories.nom, couleur: e.categories.couleur } : null,
        dispo: calculerDisponibilite(etat, disponibilites.get(e.id), jour),
      };
    })
    .filter((l) => filtres.dispo !== "1" || l.dispo.type === "libre");

  return (
    <>
      {peutGererLeMateriel(user.role) && (
        <Link
          href="/equipements/nouveau"
          className="inline-flex h-10 w-max items-center rounded-full border-2 border-primary bg-primary px-5 text-sm font-extrabold text-primary-foreground"
        >
          Ajouter un équipement
        </Link>
      )}
      <FiltresCatalogue filtres={filtres} categories={categories} />
      <p className="text-sm text-ink-muted" aria-live="polite">
        {lignes.length === 1 ? "1 équipement" : `${lignes.length} équipements`}
      </p>
      {lignes.length === 0 ? (
        <div className="rounded-card bg-surface p-8 text-center text-ink-muted">
          Aucun équipement ne correspond à ces filtres. Essayez d&apos;en retirer un.
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {lignes.map((l) => (
            <LigneEquipement key={l.id} e={l} role={user.role} />
          ))}
        </div>
      )}
    </>
  );
}

function CatalogueSkeleton() {
  return (
    <div className="flex flex-col gap-3" aria-hidden="true">
      <Skeleton className="h-11 w-full rounded-full" />
      {Array.from({ length: 5 }, (_, i) => (
        <Skeleton key={i} className="h-20 w-full rounded-card" />
      ))}
    </div>
  );
}
