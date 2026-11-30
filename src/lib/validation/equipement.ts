import { z } from "zod";
import { ETATS } from "@/lib/equipements";

/** Champs du formulaire matériel. `categorieId` vide = « Sans catégorie ». */
export const equipementSchema = z.object({
  nom: z.string().trim().min(1, "Saisissez le nom de l'équipement.").max(100, "100 caractères au maximum."),
  description: z.string().trim().max(500, "500 caractères au maximum."),
  etat: z.enum(ETATS, "Choisissez l'état de l'équipement."),
  categorieId: z.union([z.literal(""), z.guid()]),
});
export type EquipementValues = z.infer<typeof equipementSchema>;
