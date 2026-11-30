"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { peutGererLeMateriel } from "@/lib/permissions";
import { createClient } from "@/lib/supabase/server";
import { categorieSchema, type CategorieValues } from "@/lib/validation/categorie";

export type ResultatCategorie = { error: string };

const REFUS = "Seul le responsable gère les catégories.";

/** Rôle lu en base, pas dans le formulaire. La RLS refuse aussi l'écriture à un membre. */
async function verifierResponsable() {
  const user = await getCurrentUser();
  return peutGererLeMateriel(user.role);
}

const versLigne = (v: CategorieValues) => ({
  nom: v.nom,
  couleur: v.couleur,
  description: v.description === "" ? null : v.description,
});

function messageErreur(code: string | undefined) {
  if (code === "23505") return "Une catégorie porte déjà ce nom. Choisissez-en un autre.";
  return "Impossible d'enregistrer la catégorie pour le moment. Réessayez dans un instant.";
}

function rafraichir() {
  revalidatePath("/categories");
  revalidatePath("/equipements");
  revalidatePath("/");
}

export async function creerCategorie(values: CategorieValues): Promise<ResultatCategorie> {
  const parsed = categorieSchema.safeParse(values);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Vérifiez les champs du formulaire." };
  if (!(await verifierResponsable())) return { error: REFUS };

  const supabase = await createClient();
  const { error } = await supabase.from("categories").insert(versLigne(parsed.data));
  if (error) return { error: messageErreur(error.code) };

  rafraichir();
  redirect("/categories");
}

export async function modifierCategorie(id: string, values: CategorieValues): Promise<ResultatCategorie> {
  const idOk = z.guid().safeParse(id);
  const parsed = categorieSchema.safeParse(values);
  if (!idOk.success) return { error: "Cette catégorie est introuvable." };
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Vérifiez les champs du formulaire." };
  if (!(await verifierResponsable())) return { error: REFUS };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .update(versLigne(parsed.data))
    .eq("id", idOk.data)
    .select("id");
  if (error) return { error: messageErreur(error.code) };
  if (data.length === 0) return { error: "Cette catégorie n'existe plus." };

  rafraichir();
  redirect("/categories");
}

/** Refusée par la base si la catégorie contient du matériel (on delete restrict) : on le dit clairement. */
export async function supprimerCategorie(id: string): Promise<ResultatCategorie> {
  const idOk = z.guid().safeParse(id);
  if (!idOk.success) return { error: "Cette catégorie est introuvable." };
  if (!(await verifierResponsable())) return { error: REFUS };

  const supabase = await createClient();
  const { data, error } = await supabase.from("categories").delete().eq("id", idOk.data).select("id");
  if (error) {
    if (error.code === "23503") {
      return {
        error:
          "Suppression impossible : cette catégorie contient du matériel. Déplacez ou supprimez d'abord ses équipements.",
      };
    }
    return { error: "Impossible de supprimer la catégorie pour le moment. Réessayez dans un instant." };
  }
  if (data.length === 0) return { error: "Cette catégorie n'existe plus." };

  rafraichir();
  redirect("/categories");
}
