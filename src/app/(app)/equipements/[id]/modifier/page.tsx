import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { z } from "zod";
import { envoyerPhotoEquipement, supprimerPhotoEquipement } from "@/app/actions/photos";
import { TeleverserImage } from "@/components/televerser-image";
import { BoutonSupprimerEquipement } from "@/components/equipements/bouton-supprimer";
import { EquipementForm } from "@/components/equipements/equipement-form";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentUser } from "@/lib/auth";
import { getCategories, getEquipement } from "@/lib/data/equipements";
import { lireEtat } from "@/lib/equipements";
import { peutGererLeMateriel } from "@/lib/permissions";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Modifier un équipement" };

export default function ModifierEquipementPage({ params }: PageProps<"/equipements/[id]/modifier">) {
  return (
    <Suspense fallback={<Skeleton className="h-96 rounded-card" aria-hidden="true" />}>
      <Contenu params={params} />
    </Suspense>
  );
}

async function Contenu({ params }: { params: PageProps<"/equipements/[id]/modifier">["params"] }) {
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

  if (!peutGererLeMateriel(user.role)) {
    return (
      <div className="flex flex-col gap-4">
        {retour}
        <section className="rounded-card bg-surface p-5">
          <h1 className="text-[1.7rem] font-semibold">Accès réservé</h1>
          <p className="mt-2">Seul le responsable modifie le matériel.</p>
        </section>
      </div>
    );
  }

  const supabase = await createClient();
  const [equipement, categories] = await Promise.all([getEquipement(supabase, id.data), getCategories(supabase)]);
  if (!equipement) notFound();

  return (
    <div className="flex flex-col gap-4">
      {retour}
      <h1 className="text-[1.7rem] font-semibold">Modifier « {equipement.nom} »</h1>
      <section className="rounded-card bg-surface p-5">
        <EquipementForm
          categories={categories}
          equipementId={equipement.id}
          valeurs={{
            nom: equipement.nom,
            description: equipement.description ?? "",
            etat: lireEtat(equipement.etat),
            categorieId: equipement.categories?.id ?? "",
          }}
        />
      </section>
      <section aria-labelledby="titre-photo" className="rounded-card bg-surface p-5">
        <h2 id="titre-photo" className="mb-3 text-lg font-semibold">
          Photo
        </h2>
        <TeleverserImage
          libelle="Photo de l'équipement"
          envoyer={envoyerPhotoEquipement.bind(null, equipement.id)}
          retirer={supprimerPhotoEquipement.bind(null, equipement.id)}
          aUneImage={Boolean(equipement.photo_url)}
        />
      </section>
      <section aria-labelledby="titre-suppression" className="rounded-card bg-surface p-5">
        <h2 id="titre-suppression" className="mb-3 text-lg font-semibold">
          Supprimer
        </h2>
        <BoutonSupprimerEquipement id={equipement.id} nom={equipement.nom} />
      </section>
    </div>
  );
}
