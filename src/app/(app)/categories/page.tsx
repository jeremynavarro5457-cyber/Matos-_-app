import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentUser } from "@/lib/auth";
import { getCategoriesAvecTotal } from "@/lib/data/equipements";
import { couleurSure } from "@/lib/equipements";
import { pluriel } from "@/lib/format";
import { peutGererLeMateriel } from "@/lib/permissions";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Catégories" };

export default function CategoriesPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-[1.7rem] font-semibold">Catégories</h1>
      <Suspense fallback={<CategoriesSkeleton />}>
        <Categories />
      </Suspense>
    </div>
  );
}

async function Categories() {
  const user = await getCurrentUser(); // session vérifiée au niveau de la page aussi (le proxy n'est qu'un premier filtre)
  const estAdmin = peutGererLeMateriel(user.role);
  const supabase = await createClient();
  const categories = await getCategoriesAvecTotal(supabase);

  const ajouter = estAdmin && (
    <Link
      href="/categories/nouveau"
      className="inline-flex h-10 w-max items-center rounded-full border-2 border-primary bg-primary px-5 text-sm font-extrabold text-primary-foreground"
    >
      Ajouter une catégorie
    </Link>
  );

  if (categories.length === 0) {
    return (
      <>
        {ajouter}
        <div className="rounded-card bg-surface p-8 text-center text-ink-muted">
          Aucune catégorie pour l&apos;instant.
        </div>
      </>
    );
  }

  return (
    <>
      {ajouter}
      <p className="text-ink-muted">Choisissez une catégorie pour voir son matériel dans le catalogue.</p>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {categories.map((c) => {
          const couleur = couleurSure(c.couleur);
          return (
            <li key={c.id} className="flex flex-col gap-2">
              <Link
                href={`/equipements?categorie=${c.id}`}
                className="flex flex-1 flex-col gap-2 rounded-card bg-surface p-5 shadow-row transition-transform hover:-translate-y-1"
              >
                <span className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="size-4 shrink-0 rounded-full bg-surface-2"
                    style={couleur ? { backgroundColor: couleur } : undefined}
                  />
                  <span className="font-heading text-xl font-semibold">{c.nom}</span>
                </span>
                {c.description && <span className="text-ink-muted">{c.description}</span>}
                <span className="mt-auto pt-2 text-sm font-extrabold text-status-accepte">
                  {pluriel(c.total, "équipement")}
                </span>
              </Link>
              {estAdmin && (
                <Link
                  href={`/categories/${c.id}/modifier`}
                  aria-label={`Modifier la catégorie ${c.nom}`}
                  className="w-max px-2 text-sm font-extrabold text-status-accepte hover:underline"
                >
                  Modifier
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}

function CategoriesSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-hidden="true">
      {Array.from({ length: 6 }, (_, i) => (
        <Skeleton key={i} className="h-32 rounded-card" />
      ))}
    </div>
  );
}
