"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { annulerDemande } from "@/app/actions/prets";
import { Button } from "@/components/ui/button";

/** Annulation en deux temps (« Annuler la demande » puis « Confirmer ») pour éviter un clic par erreur. */
export function BoutonAnnuler({ pretId, equipement }: { pretId: string; equipement: string }) {
  const [confirmer, setConfirmer] = useState(false);
  const [enCours, demarrer] = useTransition();

  function annuler() {
    demarrer(async () => {
      const resultat = await annulerDemande(pretId);
      if ("error" in resultat) {
        toast.error(resultat.error);
        setConfirmer(false);
        return;
      }
      toast.success("Demande annulée.");
    });
  }

  if (!confirmer) {
    return (
      <Button
        type="button"
        variant="destructive"
        size="sm"
        onClick={() => setConfirmer(true)}
        aria-label={`Annuler la demande pour ${equipement}`}
      >
        Annuler la demande
      </Button>
    );
  }
  return (
    <span className="flex items-center gap-2" role="group" aria-label={`Confirmer l'annulation pour ${equipement}`}>
      <Button type="button" variant="destructive" size="sm" onClick={annuler} disabled={enCours}>
        {enCours ? "Annulation…" : "Confirmer"}
      </Button>
      <Button type="button" variant="ghost" size="sm" onClick={() => setConfirmer(false)} disabled={enCours}>
        Garder
      </Button>
    </span>
  );
}
