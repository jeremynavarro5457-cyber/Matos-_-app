"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { creerEquipement, modifierEquipement } from "@/app/actions/equipements";
import { Champ } from "@/components/auth/champ";
import { MessageFormulaire } from "@/components/auth/message-formulaire";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { ETATS, LIBELLE_ETAT } from "@/lib/equipements";
import { equipementSchema, type EquipementValues } from "@/lib/validation/equipement";

type Props = {
  categories: { id: string; nom: string }[];
  /** Absent = création ; présent = modification de cet équipement. */
  equipementId?: string;
  valeurs?: EquipementValues;
};

/** Formulaire matériel (création et modification). La validation ici est un confort : l'action serveur la refait. */
export function EquipementForm({ categories, equipementId, valeurs }: Props) {
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, demarrer] = useTransition();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EquipementValues>({
    resolver: zodResolver(equipementSchema),
    defaultValues: valeurs ?? { nom: "", description: "", etat: "bon", categorieId: "" },
  });

  function envoyer(values: EquipementValues) {
    setErreur(null);
    demarrer(async () => {
      const resultat = equipementId
        ? await modifierEquipement(equipementId, values)
        : await creerEquipement(values);
      // En cas de succès, l'action redirige vers la fiche : on n'arrive ici qu'en cas d'erreur.
      if (resultat && "error" in resultat) setErreur(resultat.error);
    });
  }

  return (
    <form onSubmit={handleSubmit(envoyer)} noValidate className="flex flex-col gap-5">
      {erreur && <MessageFormulaire type="erreur">{erreur}</MessageFormulaire>}
      <Champ id="nom" label="Nom" maxLength={100} placeholder="Caméra Sony FX3" erreur={errors.nom} {...register("nom")} />

      <div className="flex flex-col gap-2">
        <Label htmlFor="description" className="text-sm font-bold">
          Description (facultatif)
        </Label>
        <Textarea
          id="description"
          rows={3}
          maxLength={500}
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

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="etat" className="text-sm font-bold">
            État
          </Label>
          <NativeSelect id="etat" {...register("etat")}>
            {ETATS.map((e) => (
              <option key={e} value={e}>
                {LIBELLE_ETAT[e]}
              </option>
            ))}
          </NativeSelect>
          {errors.etat && <p className="px-2 text-sm font-semibold text-status-refuse">{errors.etat.message}</p>}
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="categorieId" className="text-sm font-bold">
            Catégorie
          </Label>
          <NativeSelect id="categorieId" {...register("categorieId")}>
            <option value="">Sans catégorie</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nom}
              </option>
            ))}
          </NativeSelect>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button type="submit" size="lg" disabled={enCours}>
          {enCours ? "Enregistrement…" : equipementId ? "Enregistrer les modifications" : "Ajouter l'équipement"}
        </Button>
        <Link
          href={equipementId ? `/equipements/${equipementId}` : "/equipements"}
          className="inline-flex h-12 items-center rounded-full border-2 border-transparent px-7 text-base font-extrabold hover:bg-surface-2"
        >
          Annuler
        </Link>
      </div>
    </form>
  );
}
