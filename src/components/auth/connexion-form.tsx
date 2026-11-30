"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { connexion } from "@/app/actions/auth";
import { connexionSchema, type ConnexionValues } from "@/lib/validation/auth";
import { Champ } from "./champ";
import { MessageFormulaire } from "./message-formulaire";

export function ConnexionForm() {
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, demarrer] = useTransition();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ConnexionValues>({ resolver: zodResolver(connexionSchema) });

  function envoyer(values: ConnexionValues) {
    setErreur(null);
    demarrer(async () => {
      const resultat = await connexion(values);
      // En cas de succès, l'action redirige : on n'arrive ici qu'en cas d'erreur.
      if (resultat && "error" in resultat) setErreur(resultat.error);
    });
  }

  return (
    <form onSubmit={handleSubmit(envoyer)} noValidate className="flex flex-col gap-5">
      {erreur && <MessageFormulaire type="erreur">{erreur}</MessageFormulaire>}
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
        label="Mot de passe"
        type="password"
        autoComplete="current-password"
        erreur={errors.password}
        {...register("password")}
      />
      <Button type="submit" variant="outline" size="lg" disabled={enCours}>
        {enCours ? "Connexion…" : "Se connecter"}
      </Button>
    </form>
  );
}
