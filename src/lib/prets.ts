import { z } from "zod";
import type { StatusTone } from "@/components/status-pill";
import { formaterJour } from "@/lib/format";

const STATUTS = ["demande", "accepte", "sorti", "rendu", "refuse"] as const;
export type StatutPret = (typeof STATUTS)[number];

export const lireStatut = (v: string): StatutPret | null => {
  const r = z.enum(STATUTS).safeParse(v);
  return r.success ? r.data : null;
};

/**
 * Libellé et couleur d'un prêt (docs/design-system.md, section 2).
 * « En retard » n'est pas stocké : c'est un prêt sorti dont le retour prévu est dépassé.
 */
export function etiquettePret(
  statut: StatutPret,
  dateSortie: string,
  dateRetourPrevue: string,
  aujourdhui: string,
): { tone: StatusTone; label: string } {
  switch (statut) {
    case "demande":
      return { tone: "demande", label: "Demande envoyée" };
    case "accepte":
      return { tone: "accepte", label: `Accepté · dès le ${formaterJour(dateSortie)}` };
    case "sorti": {
      if (dateRetourPrevue < aujourdhui) {
        const jours = Math.round(
          (Date.parse(aujourdhui) - Date.parse(dateRetourPrevue)) / 86_400_000,
        );
        return { tone: "retard", label: `En retard · ${jours} j` };
      }
      return { tone: "sorti", label: `Sorti · retour le ${formaterJour(dateRetourPrevue)}` };
    }
    case "rendu":
      return { tone: "rendu", label: "Rendu" };
    case "refuse":
      return { tone: "refuse", label: "Refusé" };
  }
}

/** Filtres de « Mes prêts » lus dans l'adresse (?statut=…). « retard » n'est pas stocké : il se calcule. */
export const FILTRES_PRETS = ["demande", "accepte", "sorti", "retard", "rendu", "refuse"] as const;
export type FiltrePret = (typeof FILTRES_PRETS)[number];

export const LIBELLE_FILTRE_PRET: Record<FiltrePret, string> = {
  demande: "Demandes envoyées",
  accepte: "Acceptés",
  sorti: "Sortis",
  retard: "En retard",
  rendu: "Rendus",
  refuse: "Refusés",
};

export const filtrePretSchema = z.object({
  statut: z.preprocess(
    (v) => (Array.isArray(v) ? v[0] : v),
    z.enum(FILTRES_PRETS).optional().catch(undefined),
  ),
});

export function correspondAuFiltre(
  filtre: FiltrePret | undefined,
  statut: string,
  dateRetourPrevue: string,
  aujourdhui: string,
) {
  if (!filtre) return true;
  if (filtre === "retard") return statut === "sorti" && dateRetourPrevue < aujourdhui;
  return statut === filtre;
}
