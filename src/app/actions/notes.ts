"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { ajoutNoteSchema, contenuNoteSchema } from "@/lib/validation/note";

export type ResultatNote = { error: string } | { ok: true };

const ERREUR_GENERIQUE = "Impossible d'enregistrer la note pour le moment. Réessayez dans un instant.";

/** Écrire une note. L'auteur est TOUJOURS l'utilisateur connecté (jamais une valeur du formulaire). */
export async function ajouterNote(equipementId: string, contenu: string): Promise<ResultatNote> {
  const parsed = ajoutNoteSchema.safeParse({ equipementId, contenu });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Vérifiez votre note." };

  const user = await getCurrentUser();
  const supabase = await createClient();
  const { error } = await supabase.from("notes").insert({
    equipement_id: parsed.data.equipementId,
    auteur_id: user.id,
    contenu: parsed.data.contenu,
  });
  if (error) {
    if (error.code === "23503") return { error: "Cet équipement n'existe plus." };
    return { error: ERREUR_GENERIQUE };
  }
  revalidatePath(`/equipements/${parsed.data.equipementId}`);
  return { ok: true };
}

/** Modifier SA note. La RLS refuse aussi la note d'un autre ; ici on le dit clairement. */
export async function modifierNote(noteId: string, contenu: string): Promise<ResultatNote> {
  const id = z.guid().safeParse(noteId);
  const parsed = contenuNoteSchema.safeParse({ contenu });
  if (!id.success) return { error: "Cette note est introuvable." };
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Vérifiez votre note." };

  const user = await getCurrentUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("notes")
    .update({ contenu: parsed.data.contenu })
    .eq("id", id.data)
    .eq("auteur_id", user.id)
    .select("equipement_id");
  if (error) return { error: ERREUR_GENERIQUE };
  if (data.length === 0) return { error: "Vous ne pouvez modifier que vos propres notes." };
  revalidatePath(`/equipements/${data[0].equipement_id}`);
  return { ok: true };
}

/** Supprimer SA note. */
export async function supprimerNote(noteId: string): Promise<ResultatNote> {
  const id = z.guid().safeParse(noteId);
  if (!id.success) return { error: "Cette note est introuvable." };

  const user = await getCurrentUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("notes")
    .delete()
    .eq("id", id.data)
    .eq("auteur_id", user.id)
    .select("equipement_id");
  if (error) return { error: "Impossible de supprimer la note pour le moment. Réessayez dans un instant." };
  if (data.length === 0) return { error: "Vous ne pouvez supprimer que vos propres notes." };
  revalidatePath(`/equipements/${data[0].equipement_id}`);
  return { ok: true };
}
