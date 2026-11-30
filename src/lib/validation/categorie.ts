import { z } from "zod";

/** Couleur : hexadécimal strict (#RRGGBB), car elle est injectée dans un style. */
export const categorieSchema = z.object({
  nom: z.string().trim().min(1, "Saisissez le nom de la catégorie.").max(50, "50 caractères au maximum."),
  couleur: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Choisissez une couleur."),
  description: z.string().trim().max(200, "200 caractères au maximum."),
});
export type CategorieValues = z.infer<typeof categorieSchema>;
