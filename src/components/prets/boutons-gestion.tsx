"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { changerStatutPret } from "@/app/actions/prets";
import { Button } from "@/components/ui/button";
import { ACTIONS_PRET, actionsPossibles } from "@/lib/prets";

/** Boutons du responsable : seuls les passages autorisés pour le statut du prêt sont proposés. */
export function BoutonsGestion({
  pretId,
  statut,
  equipement,
}: {
  pretId: string;
  statut: string;
  equipement: string;
}) {
  const [enCours, demarrer] = useTransition();
  const actions = actionsPossibles(statut);
  if (actions.length === 0) return null;

  function lancer(action: (typeof actions)[number]) {
    demarrer(async () => {
      const resultat = await changerStatutPret(pretId, action);
      if ("error" in resultat) toast.error(resultat.error);
      else toast.success(resultat.message);
    });
  }

  return (
    <div className="flex flex-wrap gap-2">
      {actions.map((a) => (
        <Button
          key={a}
          type="button"
          size="sm"
          variant={a === "refuser" ? "destructive" : a === "valider" ? "default" : "outline"}
          disabled={enCours}
          onClick={() => lancer(a)}
          aria-label={`${ACTIONS_PRET[a].libelle} : ${equipement}`}
        >
          {ACTIONS_PRET[a].libelle}
        </Button>
      ))}
    </div>
  );
}
