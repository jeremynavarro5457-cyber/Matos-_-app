import { z } from "zod";

/** Seuls le prénom et le nom se modifient ici : jamais le rôle, jamais l'e-mail. */
export const profilSchema = z.object({
  prenom: z.string().trim().min(1, "Saisissez votre prénom.").max(60, "60 caractères au maximum."),
  nom: z.string().trim().min(1, "Saisissez votre nom.").max(60, "60 caractères au maximum."),
});
export type ProfilValues = z.infer<typeof profilSchema>;
