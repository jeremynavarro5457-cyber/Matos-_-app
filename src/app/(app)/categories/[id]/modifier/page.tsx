import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { z } from "zod";
import { BoutonSupprimerCategorie } from "@/components/categories/bouton-supprimer";
import { CategorieForm } from "@/components/categories/categorie-form";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentUser } from "@/lib/auth";
import { getCategoriesAvecTotal } from "@/lib/data/equipements";
import { couleurSure } from "@/lib/equipements";
import { pluriel } from "@/lib/format";
import { peutGererLeMateriel } from "@/lib/permissions";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Modifier une catégorie" };

export default function ModifierCategoriePage({ params }: PageProps<"/categories/[id]/modifier">) {
  return (
    <div className="flex flex-col gap-4">
      <Link
        href="/categories"
        className="inline-flex w-max items-center gap-2 text-sm font-extrabold text-status-accepte hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Catégories
      </Link>
      <Suspense fallback={<Skeleton className="h-72 rounded-card" aria-hidden="true" />}>
        <Contenu params={params} />
      </Suspense>
    </div>
  );
}

async function Contenu({ params }: { params: PageProps<"/categories/[id]/modifier">["params"] }) {
  const id = z.guid().safeParse((await params).id);
  if (!id.success) notFound();

  const user = await getCurrentUser();
  if (!peutGererLeMateriel(user.role)) {
    return (
      <section className="rounded-card bg-surface p-5">
        <h1 className="text-[1.7rem] font-semibold">Accès réservé</h1>
        <p className="mt-2">Seul le responsable gère les catégories.</p>
      </section>
    );
  }

  const categorie = (await getCategoriesAvecTotal(await createClient())).find((c) => c.id === id.data);
  if (!categorie) notFound();

  return (
    <>
      <h1 className="text-[1.7rem] font-semibold">Modifier « {categorie.nom} »</h1>
      <section className="rounded-card bg-surface p-5">
        <CategorieForm
          categorieId={categorie.id}
          valeurs={{
            nom: categorie.nom,
            couleur: couleurSure(categorie.couleur) ?? "#2563EB",
            description: categorie.description ?? "",
          }}
        />
      </section>
      <section aria-labelledby="titre-suppression" className="rounded-card bg-surface p-5">
        <h2 id="titre-suppression" className="mb-2 text-lg font-semibold">
          Supprimer
        </h2>
        {categorie.total > 0 && (
          <p className="mb-3 text-ink-muted">
            Cette catégorie contient {pluriel(categorie.total, "équipement")} : elle ne peut pas être supprimée tant
            qu&apos;il en reste.
          </p>
        )}
        <BoutonSupprimerCategorie id={categorie.id} nom={categorie.nom} />
      </section>
    </>
  );
}
