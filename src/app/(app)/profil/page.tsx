import type { Metadata } from "next";
import { Suspense } from "react";
import { LogOut } from "lucide-react";
import { deconnexion } from "@/app/actions/auth";
import { envoyerAvatar, supprimerAvatar } from "@/app/actions/photos";
import { TeleverserImage } from "@/components/televerser-image";
import { ProfilForm } from "@/components/profil/profil-form";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentUser } from "@/lib/auth";
import { libelleRole } from "@/lib/permissions";

export const metadata: Metadata = { title: "Profil" };

export default function ProfilPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-[1.7rem] font-semibold">Profil</h1>
      <Suspense fallback={<Skeleton className="h-96 rounded-card" aria-hidden="true" />}>
        <Profil />
      </Suspense>
    </div>
  );
}

async function Profil() {
  const user = await getCurrentUser();
  return (
    <>
      <section aria-labelledby="titre-infos" className="rounded-card bg-surface p-5">
        <h2 id="titre-infos" className="mb-3 text-xl font-semibold">
          Mon compte
        </h2>
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
          <dt className="font-bold text-ink-muted">E-mail</dt>
          <dd className="break-all">{user.email}</dd>
          <dt className="font-bold text-ink-muted">Rôle</dt>
          <dd>{libelleRole(user.role)}</dd>
        </dl>
        <p className="mt-3 text-sm text-ink-muted">Ces deux informations ne se modifient pas ici.</p>
      </section>

      <section aria-labelledby="titre-modifier" className="rounded-card bg-surface p-5">
        <h2 id="titre-modifier" className="mb-4 text-xl font-semibold">
          Mes informations
        </h2>
        <ProfilForm valeurs={{ prenom: user.prenom ?? "", nom: user.nom ?? "" }} />
      </section>

      <section aria-labelledby="titre-avatar" className="rounded-card bg-surface p-5">
        <h2 id="titre-avatar" className="mb-4 text-xl font-semibold">
          Ma photo
        </h2>
        <TeleverserImage
          libelle="Photo de profil"
          envoyer={envoyerAvatar}
          retirer={supprimerAvatar}
          aUneImage={Boolean(user.avatar_url)}
        />
      </section>

      <form action={deconnexion}>
        <Button type="submit" variant="outline">
          <LogOut aria-hidden="true" data-icon="inline-start" />
          Se déconnecter
        </Button>
      </form>
    </>
  );
}
