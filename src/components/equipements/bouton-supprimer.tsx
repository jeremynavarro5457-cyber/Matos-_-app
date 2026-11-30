"use client";

import { useState, useTransition } from "react";
import { supprimerEquipement } from "@/app/actions/equipements";
import { MessageFormulaire } from "@/components/auth/message-formulaire";
import { Button } from "@/components/ui/button";

/** Suppression en deux temps. La base refuse si l'équipement a des prêts : le message l'explique. */
export function BoutonSupprimerEquipement({ id, nom }: { id: string; nom: string }) {
  const [confirmer, setConfirmer] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, demarrer] = useTransition();

  function supprimer() {
    setErreur(null);
    demarrer(async () => {
      const resultat = await supprimerEquipement(id);
      // En cas de succès, l'action redirige vers le catalogue.
      if (resultat && "error" in resultat) {
        setErreur(resultat.error);
        setConfirmer(false);
      }
    });
  }

  return (
    <div className="flex flex-col gap-3">
      {erreur && <MessageFormulaire type="erreur">{erreur}</MessageFormulaire>}
      {confirmer ? (
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label={`Confirmer la suppression de ${nom}`}>
          <p className="font-bold">Supprimer « {nom} » définitivement ?</p>
          <Button type="button" variant="destructive" onClick={supprimer} disabled={enCours}>
            {enCours ? "Suppression…" : "Oui, supprimer"}
          </Button>
          <Button type="button" variant="ghost" onClick={() => setConfirmer(false)} disabled={enCours}>
            Garder
          </Button>
        </div>
      ) : (
        <Button type="button" variant="destructive" className="w-max" onClick={() => setConfirmer(true)}>
          Supprimer l&apos;équipement
        </Button>
      )}
    </div>
  );
}
