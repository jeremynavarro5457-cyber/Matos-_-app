import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { CategorieForm } from "@/components/categories/categorie-form";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentUser } from "@/lib/auth";
import { peutGererLeMateriel } from "@/lib/permissions";

export const metadata: Metadata = { title: "Ajouter une catégorie" };

export default function NouvelleCategoriePage() {
  return (
    <div className="flex flex-col gap-4">
      <Link
        href="/categories"
        className="inline-flex w-max items-center gap-2 text-sm font-extrabold text-status-accepte hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Catégories
      </Link>
      <h1 className="text-[1.7rem] font-semibold">Ajouter une catégorie</h1>
      <Suspense fallback={<Skeleton className="h-72 rounded-card" aria-hidden="true" />}>
        <Contenu />
      </Suspense>
    </div>
  );
}

async function Contenu() {
  const user = await getCurrentUser();
  if (!peutGererLeMateriel(user.role)) {
    return (
      <section className="rounded-card bg-surface p-5">
        <h2 className="text-xl font-semibold">Accès réservé</h2>
        <p className="mt-2">Seul le responsable gère les catégories.</p>
      </section>
    );
  }
  return (
    <section className="rounded-card bg-surface p-5">
      <CategorieForm />
    </section>
  );
}
