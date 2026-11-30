"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { peutGererLeMateriel } from "@/lib/permissions";
import { createClient } from "@/lib/supabase/server";
import { equipementSchema, type EquipementValues } from "@/lib/validation/equipement";

export type ResultatEquipement = { error: string };

const REFUS = "Seul le responsable gère le matériel.";

/** Rôle lu en base, pas dans le formulaire. La RLS refuse aussi l'écriture à un membre. */
async function verifierResponsable() {
  const user = await getCurrentUser();
  return peutGererLeMateriel(user.role);
}

const versLigne = (v: EquipementValues) => ({
  nom: v.nom,
  description: v.description === "" ? null : v.description,
  etat: v.etat,
  category_id: v.categorieId === "" ? null : v.categorieId,
});

function messageErreur(code: string | undefined) {
  if (code === "23503") return "Cette catégorie n'existe plus. Choisissez-en une autre.";
  return "Impossible d'enregistrer le matériel pour le moment. Réessayez dans un instant.";
}

export async function creerEquipement(values: EquipementValues): Promise<ResultatEquipement> {
  const parsed = equipementSchema.safeParse(values);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Vérifiez les champs du formulaire." };
  if (!(await verifierResponsable())) return { error: REFUS };

  const supabase = await createClient();
  const { data, error } = await supabase.from("equipements").insert(versLigne(parsed.data)).select("id").single();
  if (error) return { error: messageErreur(error.code) };

  revalidatePath("/equipements");
  revalidatePath("/");
  redirect(`/equipements/${data.id}`);
}

export async function modifierEquipement(id: string, values: EquipementValues): Promise<ResultatEquipement> {
  const idOk = z.guid().safeParse(id);
  const parsed = equipementSchema.safeParse(values);
  if (!idOk.success) return { error: "Cet équipement est introuvable." };
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Vérifiez les champs du formulaire." };
  if (!(await verifierResponsable())) return { error: REFUS };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("equipements")
    .update(versLigne(parsed.data))
    .eq("id", idOk.data)
    .select("id");
  if (error) return { error: messageErreur(error.code) };
  if (data.length === 0) return { error: "Cet équipement n'existe plus." };

  revalidatePath("/equipements");
  revalidatePath(`/equipements/${idOk.data}`);
  revalidatePath("/");
  redirect(`/equipements/${idOk.data}`);
}

/** Suppression refusée par la base si l'équipement a des prêts (on delete restrict) : on le dit clairement. */
export async function supprimerEquipement(id: string): Promise<ResultatEquipement> {
  const idOk = z.guid().safeParse(id);
  if (!idOk.success) return { error: "Cet équipement est introuvable." };
  if (!(await verifierResponsable())) return { error: REFUS };

  const supabase = await createClient();
  const { data, error } = await supabase.from("equipements").delete().eq("id", idOk.data).select("id");
  if (error) {
    if (error.code === "23503") {
      return {
        error:
          "Suppression impossible : cet équipement a des prêts dans l'historique. Passez-le plutôt « En réparation » pour qu'il ne soit plus empruntable.",
      };
    }
    return { error: "Impossible de supprimer le matériel pour le moment. Réessayez dans un instant." };
  }
  if (data.length === 0) return { error: "Cet équipement n'existe plus." };

  revalidatePath("/equipements");
  revalidatePath("/");
  redirect("/equipements");
}
