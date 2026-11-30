import { supabaseUrl } from "@/lib/supabase/env";

export type Bucket = "avatars" | "equipements";

const prefixe = (bucket: Bucket) => `${supabaseUrl}/storage/v1/object/public/${bucket}/`;

/** Adresse publique d'un fichier du stockage du projet. */
export const urlPublique = (bucket: Bucket, chemin: string) => `${prefixe(bucket)}${chemin}`;

/**
 * N'affiche une image que si elle vient bien du stockage du projet (bon bucket, pas de « .. »).
 * La base le garantit déjà (contrainte CHECK) ; on revérifie à l'affichage, par prudence.
 */
export function urlImageSure(url: string | null | undefined, bucket: Bucket): string | null {
  if (!url || !url.startsWith(prefixe(bucket)) || url.includes("..")) return null;
  return url;
}

/** Chemin d'un fichier dans son bucket, d'après son adresse publique (pour le supprimer). */
export function cheminDepuisUrl(url: string | null | undefined, bucket: Bucket): string | null {
  const sure = urlImageSure(url, bucket);
  return sure ? decodeURIComponent(sure.slice(prefixe(bucket).length)) : null;
}
