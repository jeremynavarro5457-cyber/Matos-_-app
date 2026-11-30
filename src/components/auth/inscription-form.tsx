"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { inscription } from "@/app/actions/auth";
import { inscriptionSchema, type InscriptionValues } from "@/lib/validation/auth";
import { Champ } from "./champ";
import { MessageFormulaire } from "./message-formulaire";

export function InscriptionForm() {
  const [erreur, setErreur] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [enCours, demarrer] = useTransition();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<InscriptionValues>({ resolver: zodResolver(inscriptionSchema) });

  function envoyer(values: InscriptionValues) {
    setErreur(null);
    setInfo(null);
    demarrer(async () => {
      const resultat = await inscription(values);
      if (resultat && "error" in resultat) setErreur(resultat.error);
      else if (resultat && "info" in resultat) setInfo(resultat.info);
    });
  }

  return (
    <form onSubmit={handleSubmit(envoyer)} noValidate className="flex flex-col gap-5">
      {erreur && <MessageFormulaire type="erreur">{erreur}</MessageFormulaire>}
      {info && <MessageFormulaire type="info">{info}</MessageFormulaire>}
      <div className="grid gap-5 sm:grid-cols-2">
        <Champ
          id="prenom"
          label="Prénom"
          autoComplete="given-name"
          erreur={errors.prenom}
          {...register("prenom")}
        />
        <Champ
          id="nom"
          label="Nom"
          autoComplete="family-name"
          erreur={errors.nom}
          {...register("nom")}
        />
      </div>
      <Champ
        id="email"
        label="E-mail"
        type="email"
        autoComplete="email"
        placeholder="prenom@ecole.fr"
        erreur={errors.email}
        {...register("email")}
      />
      <Champ
        id="password"
        label="Mot de passe (8 caractères minimum)"
        type="password"
        autoComplete="new-password"
        erreur={errors.password}
        {...register("password")}
      />
      <Champ
        id="confirmation"
        label="Confirmer le mot de passe"
        type="password"
        autoComplete="new-password"
        erreur={errors.confirmation}
        {...register("confirmation")}
      />
      <Button type="submit" variant="outline" size="lg" disabled={enCours}>
        {enCours ? "Création…" : "Créer mon compte"}
      </Button>
    </form>
  );
}
