import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { EquipementForm } from "@/components/equipements/equipement-form";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentUser } from "@/lib/auth";
import { getCategories } from "@/lib/data/equipements";
import { peutGererLeMateriel } from "@/lib/permissions";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Ajouter un équipement" };

export default function NouvelEquipementPage() {
  return (
    <div className="flex flex-col gap-4">
      <Link
        href="/equipements"
        className="inline-flex w-max items-center gap-2 text-sm font-extrabold text-status-accepte hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Catalogue
      </Link>
      <h1 className="text-[1.7rem] font-semibold">Ajouter un équipement</h1>
      <Suspense fallback={<Skeleton className="h-96 rounded-card" aria-hidden="true" />}>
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
        <p className="mt-2">Seul le responsable ajoute du matériel.</p>
      </section>
    );
  }
  const categories = await getCategories(await createClient());
  return (
    <section className="rounded-card bg-surface p-5">
      <EquipementForm categories={categories} />
    </section>
  );
}
