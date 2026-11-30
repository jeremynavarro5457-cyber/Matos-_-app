import { z } from "zod";

export const NOTE_MAX = 1000;

export const contenuNoteSchema = z.object({
  contenu: z
    .string()
    .trim()
    .min(1, "Écrivez votre note avant de l'envoyer.")
    .max(NOTE_MAX, `${NOTE_MAX} caractères au maximum.`),
});
export type ContenuNoteValues = z.infer<typeof contenuNoteSchema>;

export const ajoutNoteSchema = contenuNoteSchema.extend({ equipementId: z.guid() });
