"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { modifierProfil } from "@/app/actions/profil";
import { Champ } from "@/components/auth/champ";
import { MessageFormulaire } from "@/components/auth/message-formulaire";
import { Button } from "@/components/ui/button";
import { profilSchema, type ProfilValues } from "@/lib/validation/profil";

/** Formulaire du profil. La validation ici est un confort : l'action serveur la refait. */
export function ProfilForm({ valeurs }: { valeurs: ProfilValues }) {
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, demarrer] = useTransition();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProfilValues>({ resolver: zodResolver(profilSchema), defaultValues: valeurs });

  function envoyer(values: ProfilValues) {
    setErreur(null);
    demarrer(async () => {
      const resultat = await modifierProfil(values);
      if ("error" in resultat) {
        setErreur(resultat.error);
        return;
      }
      reset(values);
      toast.success("Profil enregistré.");
    });
  }

  return (
    <form onSubmit={handleSubmit(envoyer)} noValidate className="flex flex-col gap-5">
      {erreur && <MessageFormulaire type="erreur">{erreur}</MessageFormulaire>}
      <div className="grid gap-5 sm:grid-cols-2">
        <Champ id="prenom" label="Prénom" autoComplete="given-name" maxLength={60} erreur={errors.prenom} {...register("prenom")} />
        <Champ id="nom" label="Nom" autoComplete="family-name" maxLength={60} erreur={errors.nom} {...register("nom")} />
      </div>
      <Button type="submit" size="lg" className="w-max" disabled={enCours}>
        {enCours ? "Enregistrement…" : "Enregistrer"}
      </Button>
    </form>
  );
}
