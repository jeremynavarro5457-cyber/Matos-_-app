"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { creerCategorie, modifierCategorie } from "@/app/actions/categories";
import { Champ } from "@/components/auth/champ";
import { MessageFormulaire } from "@/components/auth/message-formulaire";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { categorieSchema, type CategorieValues } from "@/lib/validation/categorie";

/** Formulaire catégorie (création et modification). La validation ici est un confort : l'action serveur la refait. */
export function CategorieForm({ categorieId, valeurs }: { categorieId?: string; valeurs?: CategorieValues }) {
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, demarrer] = useTransition();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CategorieValues>({
    resolver: zodResolver(categorieSchema),
    defaultValues: valeurs ?? { nom: "", couleur: "#2563EB", description: "" },
  });

  function envoyer(values: CategorieValues) {
    setErreur(null);
    demarrer(async () => {
      const resultat = categorieId ? await modifierCategorie(categorieId, values) : await creerCategorie(values);
      // En cas de succès, l'action redirige vers la liste : on n'arrive ici qu'en cas d'erreur.
      if (resultat && "error" in resultat) setErreur(resultat.error);
    });
  }

  return (
    <form onSubmit={handleSubmit(envoyer)} noValidate className="flex flex-col gap-5">
      {erreur && <MessageFormulaire type="erreur">{erreur}</MessageFormulaire>}
      <Champ id="nom" label="Nom" maxLength={50} placeholder="Audio-vidéo" erreur={errors.nom} {...register("nom")} />

      <div className="flex flex-col gap-2">
        <Label htmlFor="couleur" className="text-sm font-bold">
          Couleur
        </Label>
        <input
          id="couleur"
          type="color"
          className="h-11 w-24 cursor-pointer rounded-full border-2 border-line-strong bg-surface p-1"
          aria-invalid={errors.couleur ? true : undefined}
          aria-describedby={errors.couleur ? "couleur-erreur" : undefined}
          {...register("couleur")}
        />
        {errors.couleur && (
          <p id="couleur-erreur" className="px-2 text-sm font-semibold text-status-refuse">
            {errors.couleur.message}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="description" className="text-sm font-bold">
          Description (facultatif)
        </Label>
        <Textarea
          id="description"
          rows={2}
          maxLength={200}
          aria-invalid={errors.description ? true : undefined}
          aria-describedby={errors.description ? "description-erreur" : undefined}
          {...register("description")}
        />
        {errors.description && (
          <p id="description-erreur" className="px-2 text-sm font-semibold text-status-refuse">
            {errors.description.message}
          </p>
        )}
      </div>

      <div className="flex flex-wrap gap-3">
        <Button type="submit" size="lg" disabled={enCours}>
          {enCours ? "Enregistrement…" : categorieId ? "Enregistrer les modifications" : "Ajouter la catégorie"}
        </Button>
        <Link
          href="/categories"
          className="inline-flex h-12 items-center rounded-full border-2 border-transparent px-7 text-base font-extrabold hover:bg-surface-2"
        >
          Annuler
        </Link>
      </div>
    </form>
  );
}
