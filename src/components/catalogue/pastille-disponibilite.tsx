import { StatusPill } from "@/components/status-pill";
import { formaterJour } from "@/lib/format";
import type { Disponibilite } from "@/lib/equipements";

export function PastilleDisponibilite({ dispo }: { dispo: Disponibilite }) {
  switch (dispo.type) {
    case "reparation":
      return <StatusPill tone="reparation">En réparation</StatusPill>;
    case "prete":
      if (dispo.enRetard && dispo.jusquau) {
        return <StatusPill tone="retard">Retour attendu depuis le {formaterJour(dispo.jusquau)}</StatusPill>;
      }
      return (
        <StatusPill tone="sorti">
          {dispo.jusquau ? `Prêté jusqu'au ${formaterJour(dispo.jusquau)}` : "Prêté"}
        </StatusPill>
      );
    case "libre":
      return <StatusPill tone="dispo">Disponible</StatusPill>;
  }
}
