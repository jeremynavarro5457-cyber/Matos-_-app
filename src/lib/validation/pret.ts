import { z } from "zod";

const jour = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choisissez une date valide.");

/** Champs de la demande. Les règles qui dépendent de la date du jour sont dans la fonction ci-dessous. */
export const demandePretSchema = z.object({
  equipementId: z.guid(),
  dateSortie: jour,
  dateRetourPrevue: jour,
});

export type DemandePretValues = z.infer<typeof demandePretSchema>;

/** Message d'erreur pour des dates incohérentes, ou null si tout va bien. `aujourdhui` : AAAA-MM-JJ. */
export function erreurDates(dateSortie: string, dateRetourPrevue: string, aujourdhui: string) {
  if (Number.isNaN(Date.parse(dateSortie)) || Number.isNaN(Date.parse(dateRetourPrevue))) {
    return "Choisissez une date valide.";
  }
  if (dateSortie < aujourdhui) return "La date de sortie ne peut pas être dans le passé.";
  if (dateRetourPrevue <= dateSortie) return "Le retour doit être après la sortie.";
  return null;
}

/** Formulaire côté navigateur : seulement les deux dates (l'équipement vient de l'adresse). */
export const datesPretSchema = z.object({
  dateSortie: jour,
  dateRetourPrevue: jour,
});
export type DatesPretValues = z.infer<typeof datesPretSchema>;
