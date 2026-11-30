import { z } from "zod";

const email = z
  .string()
  .trim()
  .min(1, "Saisissez votre e-mail.")
  .pipe(z.email("Cet e-mail n'est pas valide. Exemple : prenom@ecole.fr"));

export const connexionSchema = z.object({
  email,
  password: z.string().min(1, "Saisissez votre mot de passe."),
});

export const inscriptionSchema = z
  .object({
    prenom: z.string().trim().min(1, "Saisissez votre prénom.").max(60, "60 caractères au maximum."),
    nom: z.string().trim().min(1, "Saisissez votre nom.").max(60, "60 caractères au maximum."),
    email,
    password: z
      .string()
      .min(8, "Le mot de passe doit contenir au moins 8 caractères.")
      .max(72, "72 caractères au maximum."),
    confirmation: z.string().min(1, "Confirmez votre mot de passe."),
  })
  .refine((v) => v.password === v.confirmation, {
    path: ["confirmation"],
    message: "Les deux mots de passe ne sont pas identiques.",
  });

export type ConnexionValues = z.infer<typeof connexionSchema>;
export type InscriptionValues = z.infer<typeof inscriptionSchema>;
