"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { profilSchema, type ProfilValues } from "@/lib/validation/profil";

export type ResultatProfil = { error: string } | { ok: true };

/**
 * Modifier SON prénom et SON nom. On n'envoie jamais le rôle ni l'e-mail :
 * la base n'autorise d'ailleurs que ces deux colonnes (droits par colonne).
 */
export async function modifierProfil(values: ProfilValues): Promise<ResultatProfil> {
  const parsed = profilSchema.safeParse(values);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Vérifiez les champs du formulaire." };

  const user = await getCurrentUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .update({ prenom: parsed.data.prenom, nom: parsed.data.nom })
    .eq("id", user.id)
    .select("id");
  if (error || data.length === 0) {
    return { error: "Impossible d'enregistrer votre profil pour le moment. Réessayez dans un instant." };
  }

  // Le nom s'affiche aussi dans la barre latérale (layout) : on rafraîchit tout.
  revalidatePath("/", "layout");
  return { ok: true };
}
