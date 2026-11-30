"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { lireImage } from "@/lib/fichiers";
import { peutGererLeMateriel } from "@/lib/permissions";
import { cheminDepuisUrl, urlPublique, type Bucket } from "@/lib/photos";
import { createClient } from "@/lib/supabase/server";

export type ResultatPhoto = { error: string } | { ok: true };

const ERREUR_ENVOI = "Impossible d'envoyer l'image pour le moment. Réessayez dans un instant.";

/**
 * Envoie une image dans `<dossier>/<uuid>.<ext>` et renvoie son adresse.
 * Le contrôle de la signature est fait ICI, côté serveur (Storage ne vérifie que le type annoncé) ;
 * le type enregistré est celui qu'on a détecté, jamais celui du navigateur.
 */
async function televerser(bucket: Bucket, dossier: string, fichier: FormDataEntryValue | null) {
  const lecture = await lireImage(fichier);
  if (!lecture.ok) return { ok: false, error: lecture.error } as const;

  const supabase = await createClient();
  const chemin = `${dossier}/${randomUUID()}.${lecture.image.extension}`;
  const { error } = await supabase.storage
    .from(bucket)
    .upload(chemin, lecture.octets, { contentType: lecture.image.mime, upsert: false });
  if (error) return { ok: false, error: ERREUR_ENVOI } as const;
  return { ok: true, url: urlPublique(bucket, chemin) } as const;
}

/** Suppression « au mieux » : un fichier orphelin ne bloque rien, il est juste inutile. */
async function supprimerFichier(bucket: Bucket, url: string | null) {
  const chemin = cheminDepuisUrl(url, bucket);
  if (!chemin) return;
  const supabase = await createClient();
  await supabase.storage.from(bucket).remove([chemin]);
}

/** Photo d'un équipement : responsable seulement (la RLS de Storage le refuse aussi aux membres). */
export async function envoyerPhotoEquipement(equipementId: string, formData: FormData): Promise<ResultatPhoto> {
  const id = z.guid().safeParse(equipementId);
  if (!id.success) return { error: "Cet équipement est introuvable." };
  const user = await getCurrentUser();
  if (!peutGererLeMateriel(user.role)) return { error: "Seul le responsable gère les photos du matériel." };

  const supabase = await createClient();
  const { data: actuel } = await supabase.from("equipements").select("photo_url").eq("id", id.data).maybeSingle();
  if (!actuel) return { error: "Cet équipement n'existe plus." };

  const envoi = await televerser("equipements", id.data, formData.get("image"));
  if (!envoi.ok) return { error: envoi.error };

  const { error } = await supabase.from("equipements").update({ photo_url: envoi.url }).eq("id", id.data);
  if (error) {
    await supprimerFichier("equipements", envoi.url);
    return { error: ERREUR_ENVOI };
  }
  await supprimerFichier("equipements", actuel.photo_url);

  revalidatePath("/equipements");
  revalidatePath(`/equipements/${id.data}`);
  return { ok: true };
}

export async function supprimerPhotoEquipement(equipementId: string): Promise<ResultatPhoto> {
  const id = z.guid().safeParse(equipementId);
  if (!id.success) return { error: "Cet équipement est introuvable." };
  const user = await getCurrentUser();
  if (!peutGererLeMateriel(user.role)) return { error: "Seul le responsable gère les photos du matériel." };

  const supabase = await createClient();
  const { data: actuel } = await supabase.from("equipements").select("photo_url").eq("id", id.data).maybeSingle();
  if (!actuel) return { error: "Cet équipement n'existe plus." };

  const { error } = await supabase.from("equipements").update({ photo_url: null }).eq("id", id.data);
  if (error) return { error: "Impossible de retirer la photo pour le moment. Réessayez dans un instant." };
  await supprimerFichier("equipements", actuel.photo_url);

  revalidatePath("/equipements");
  revalidatePath(`/equipements/${id.data}`);
  return { ok: true };
}

/** Avatar : chacun dans SON dossier `<user_id>/`. L'identifiant vient de la session, jamais du formulaire. */
export async function envoyerAvatar(formData: FormData): Promise<ResultatPhoto> {
  const user = await getCurrentUser();

  const envoi = await televerser("avatars", user.id, formData.get("image"));
  if (!envoi.ok) return { error: envoi.error };

  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update({ avatar_url: envoi.url }).eq("id", user.id);
  if (error) {
    await supprimerFichier("avatars", envoi.url);
    return { error: ERREUR_ENVOI };
  }
  await supprimerFichier("avatars", user.avatar_url);

  revalidatePath("/", "layout");
  return { ok: true };
}

export async function supprimerAvatar(): Promise<ResultatPhoto> {
  const user = await getCurrentUser();
  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update({ avatar_url: null }).eq("id", user.id);
  if (error) return { error: "Impossible de retirer la photo pour le moment. Réessayez dans un instant." };
  await supprimerFichier("avatars", user.avatar_url);

  revalidatePath("/", "layout");
  return { ok: true };
}
