"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { demanderPret } from "@/app/actions/prets";
import { Champ } from "@/components/auth/champ";
import { MessageFormulaire } from "@/components/auth/message-formulaire";
import { Button } from "@/components/ui/button";
import { datesPretSchema, erreurDates, type DatesPretValues } from "@/lib/validation/pret";

/** Formulaire de demande. La validation ici est un confort : l'action serveur et la base la refont. */
export function DemandeForm({ equipementId, aujourdhui }: { equipementId: string; aujourdhui: string }) {
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, demarrer] = useTransition();
  const {
    register,
    handleSubmit,
    setError,
    getValues,
    formState: { errors },
  } = useForm<DatesPretValues>({
    resolver: zodResolver(datesPretSchema),
    defaultValues: { dateSortie: aujourdhui, dateRetourPrevue: "" },
  });

  function envoyer(values: DatesPretValues) {
    setErreur(null);
    const message = erreurDates(values.dateSortie, values.dateRetourPrevue, aujourdhui);
    if (message) {
      setError(
        message.startsWith("La date de sortie") ? "dateSortie" : "dateRetourPrevue",
        { message },
      );
      return;
    }
    demarrer(async () => {
      const resultat = await demanderPret({ equipementId, ...getValues() });
      // En cas de succès, l'action redirige vers « Mes prêts » : on n'arrive ici qu'en cas d'erreur.
      if (resultat && "error" in resultat) setErreur(resultat.error);
    });
  }

  return (
    <form onSubmit={handleSubmit(envoyer)} noValidate className="flex flex-col gap-5">
      {erreur && <MessageFormulaire type="erreur">{erreur}</MessageFormulaire>}
      <div className="grid gap-5 sm:grid-cols-2">
        <Champ
          id="dateSortie"
          label="Date de sortie"
          type="date"
          min={aujourdhui}
          erreur={errors.dateSortie}
          {...register("dateSortie")}
        />
        <Champ
          id="dateRetourPrevue"
          label="Date de retour prévue"
          type="date"
          min={aujourdhui}
          erreur={errors.dateRetourPrevue}
          {...register("dateRetourPrevue")}
        />
      </div>
      <div className="flex flex-wrap gap-3">
        <Button type="submit" size="lg" disabled={enCours}>
          {enCours ? "Envoi…" : "Envoyer la demande"}
        </Button>
        <Link
          href={`/equipements/${equipementId}`}
          className="inline-flex h-12 items-center rounded-full border-2 border-transparent px-7 text-base font-extrabold hover:bg-surface-2"
        >
          Annuler
        </Link>
      </div>
    </form>
  );
}
