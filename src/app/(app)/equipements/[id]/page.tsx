import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { PastilleDisponibilite } from "@/components/catalogue/pastille-disponibilite";
import { Vignette } from "@/components/catalogue/vignette";
import { StatusPill } from "@/components/status-pill";
import { BoutonsGestion } from "@/components/prets/boutons-gestion";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ActionsNote } from "@/components/notes/actions-note";
import { FormulaireNote } from "@/components/notes/formulaire-note";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentUser } from "@/lib/auth";
import { getEquipement, getHistoriquePrets, getNotes } from "@/lib/data/equipements";
import {
  calculerDisponibilite,
  couleurSure,
  LIBELLE_ETAT,
  lireEtat,
  tonEtat,
} from "@/lib/equipements";
import { aujourdhui, formaterJour, formaterJourLong } from "@/lib/format";
import { peutDemanderUnPret, peutGererLeMateriel } from "@/lib/permissions";
import { etiquettePret, lireStatut } from "@/lib/prets";
import { getDisponibilites } from "@/lib/rpc";
import { createClient } from "@/lib/supabase/server";
import { z } from "zod";

export const metadata: Metadata = { title: "Fiche équipement" };

export default function FichePage({ params }: PageProps<"/equipements/[id]">) {
  return (
    <div className="flex flex-col gap-6">
      <Link
        href="/equipements"
        className="inline-flex w-max items-center gap-2 text-sm font-extrabold text-status-accepte hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Catalogue
      </Link>
      <Suspense fallback={<FicheSkeleton />}>
        <Fiche params={params} />
      </Suspense>
    </div>
  );
}

async function Fiche({ params }: { params: PageProps<"/equipements/[id]">["params"] }) {
  // Un identifiant qui n'est pas un UUID ne peut correspondre à rien : page introuvable.
  const id = z.guid().safeParse((await params).id);
  if (!id.success) notFound();

  const user = await getCurrentUser();
  const supabase = await createClient();
  const equipement = await getEquipement(supabase, id.data);
  if (!equipement) notFound();

  const estAdmin = user.role === "admin";
  const [disponibilites, prets, notes] = await Promise.all([
    getDisponibilites(supabase),
    getHistoriquePrets(supabase, equipement.id, estAdmin),
    getNotes(supabase, equipement.id),
  ]);

  const etat = lireEtat(equipement.etat);
  const categorie = equipement.categories;
  const couleur = categorie ? couleurSure(categorie.couleur) : null;
  const jour = aujourdhui();
  const dispo = calculerDisponibilite(etat, disponibilites.get(equipement.id), jour);

  return (
    <>
      <header>
        <h1 className="text-[1.7rem] font-semibold">{equipement.nom}</h1>
        <p className="text-ink-muted">{categorie?.nom ?? "Sans catégorie"}</p>
      </header>

      <div className="grid gap-4 lg:grid-cols-2">
        <section aria-labelledby="titre-infos" className="rounded-card bg-surface p-5 lg:row-span-2">
          <h2 id="titre-infos" className="sr-only">
            Informations
          </h2>
          <Vignette
            nom={equipement.nom}
            couleur={categorie?.couleur}
            photoUrl={equipement.photo_url}
            className="h-40 w-full rounded-3xl text-5xl"
          />
          <p className="my-4">{equipement.description || "Pas de description."}</p>
          <dl className="grid grid-cols-[auto_1fr] items-center gap-x-6 gap-y-3">
            <dt className="font-bold text-ink-muted">Disponibilité</dt>
            <dd>
              <PastilleDisponibilite dispo={dispo} />
            </dd>
            <dt className="font-bold text-ink-muted">État</dt>
            <dd>
              <StatusPill tone={tonEtat(etat)}>{LIBELLE_ETAT[etat]}</StatusPill>
            </dd>
            <dt className="font-bold text-ink-muted">Catégorie</dt>
            <dd className="flex items-center gap-2">
              {couleur && (
                <span aria-hidden="true" className="size-3 rounded-full" style={{ backgroundColor: couleur }} />
              )}
              {categorie?.nom ?? "Sans catégorie"}
            </dd>
          </dl>
          {peutGererLeMateriel(user.role) && (
            <div className="mt-5">
              <Link
                href={`/equipements/${equipement.id}/modifier`}
                className="inline-flex h-10 items-center rounded-full border-2 border-blue px-5 text-sm font-extrabold hover:bg-blue-d"
              >
                Modifier l&apos;équipement
              </Link>
            </div>
          )}
          {peutDemanderUnPret(user.role) && (
            <div className="mt-5">
              {dispo.type === "reparation" ? (
                <p className="font-bold text-ink-muted">En réparation : cet équipement ne peut pas être demandé.</p>
              ) : (
                <Link
                  href={`/equipements/${equipement.id}/demande`}
                  className="inline-flex h-10 items-center rounded-full border-2 border-primary bg-primary px-5 text-sm font-extrabold text-primary-foreground"
                >
                  Demander un prêt
                </Link>
              )}
            </div>
          )}
        </section>

        <section aria-labelledby="titre-prets" className="rounded-card bg-surface p-5">
          <h2 id="titre-prets" className="mb-3 text-xl font-semibold">
            {estAdmin ? "Historique des prêts" : "Mes prêts sur cet équipement"}
          </h2>
          {prets.length === 0 ? (
            <p className="text-ink-muted">Aucun prêt à afficher.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {prets.map((p) => {
                const statut = lireStatut(p.statut);
                const etiquette = statut
                  ? etiquettePret(statut, p.date_sortie, p.date_retour_prevue, jour)
                  : null;
                const nom = estAdmin
                  ? [p.emprunteur?.prenom, p.emprunteur?.nom].filter(Boolean).join(" ") || "Compte supprimé"
                  : "Moi";
                return (
                  <li key={p.id} className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-extrabold">{nom}</p>
                      <p className="text-sm text-ink-muted">
                        {formaterJour(p.date_sortie)} → {formaterJour(p.date_retour_prevue)}
                      </p>
                    </div>
                    {estAdmin && p.statut === "demande" ? (
                      <BoutonsGestion pretId={p.id} statut={p.statut} equipement={equipement.nom} />
                    ) : (
                      etiquette && <StatusPill tone={etiquette.tone}>{etiquette.label}</StatusPill>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section aria-labelledby="titre-notes" className="rounded-card bg-surface p-5">
          <h2 id="titre-notes" className="mb-3 text-xl font-semibold">
            Notes
          </h2>
          <FormulaireNote equipementId={equipement.id} />
          {notes.length === 0 ? (
            <p className="text-ink-muted">Aucune note pour l&apos;instant.</p>
          ) : (
            <ul className="flex flex-col gap-4">
              {notes.map((n) => {
                const auteur = [n.auteur?.prenom, n.auteur?.nom].filter(Boolean).join(" ") || "Ancien membre";
                return (
                  <li key={n.id} className="flex gap-3">
                    <Avatar>
                      <AvatarFallback className="bg-surface-2 font-heading text-xs font-semibold text-ink">
                        {auteur[0]?.toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p>
                        <span className="font-extrabold">{n.auteur?.prenom ?? "Ancien membre"}</span>{" "}
                        <time dateTime={n.created_at.slice(0, 10)} className="text-sm text-ink-muted">
                          {formaterJourLong(n.created_at.slice(0, 10))}
                        </time>
                      </p>
                      <p className="break-words whitespace-pre-line">{n.contenu}</p>
                      {n.auteur_id === user.id && <ActionsNote noteId={n.id} contenu={n.contenu} />}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}

function FicheSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-hidden="true">
      <Skeleton className="h-10 w-72 rounded-full" />
      <div className="grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-96 rounded-card" />
        <Skeleton className="h-96 rounded-card" />
      </div>
    </div>
  );
}
